// Paiement d'une publication (cahier des charges §5) — SERVEUR UNIQUEMENT.
// Règle d'or : la page n'est publiée qu'après GET /payments/{id}/verify/ = SUCCESS, une seule fois.

import { slugify } from "@/lib/slug";
import { createCheckoutSession, getCheckoutStatus, verifyPayment } from "./saspay";
import { supabaseAdmin, supabaseAsUser } from "./supabase-admin";

type Plan = "essentiel" | "premium";
const REGION = "afrique-ouest"; // prix en FCFA (XOF)

export class PaymentError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function priceOf(plan: Plan): Promise<{ decimal: string; units: number; currency: string }> {
  const { data, error } = await supabaseAdmin()
    .from("prices")
    .select("amount_cents, amount_decimal, currency")
    .eq("plan", plan)
    .eq("region", REGION)
    .single();
  if (error || !data?.amount_decimal) throw new PaymentError(500, "Tarif introuvable");
  return { decimal: data.amount_decimal as string, units: data.amount_cents as number, currency: (data.currency as string).toUpperCase() };
}

/** Crée le paiement et la session SasPay ; renvoie l'adresse de la page de paiement. */
export async function startCheckout(opts: {
  token: string;
  userId: string;
  email: string;
  eventId: string;
  plan: Plan;
  appUrl: string;
}): Promise<string> {
  // 1. L'événement doit appartenir à l'organisateur (les règles RLS le garantissent).
  const { data: ev } = await supabaseAsUser(opts.token)
    .from("events")
    .select("id, plan, status, draft")
    .eq("id", opts.eventId)
    .single();
  if (!ev) throw new PaymentError(404, "Événement introuvable");
  if (ev.status === "publie" && (ev.plan === "premium" || ev.plan === opts.plan)) {
    throw new PaymentError(409, "Cette formule est déjà active");
  }

  // 2. Montant : prix de la formule, ou différence pour passer d'Essentiel à Premium.
  const target = await priceOf(opts.plan);
  let units = target.units;
  if (ev.status === "publie" && ev.plan === "essentiel" && opts.plan === "premium") {
    units -= (await priceOf("essentiel")).units;
  }
  const amount = `${units}.00`; // FCFA : chaîne décimale, jamais un flottant

  // 3. Paiement « en attente » enregistré AVANT d'appeler SasPay.
  const admin = supabaseAdmin();
  const { data: pay, error } = await admin
    .from("payments")
    .insert({ event_id: ev.id, plan: opts.plan, amount_cents: units, currency: target.currency.toLowerCase(), status: "en_attente", owner_id: opts.userId })
    .select("id")
    .single();
  if (error || !pay) throw new PaymentError(500, "Impossible d'enregistrer le paiement");

  // 4. Session de paiement hébergée par SasPay.
  const hosts = String((ev.draft as { hosts?: string })?.hosts ?? "").trim();
  const session = await createCheckoutSession({
    amount,
    currency: target.currency,
    description: `Golden Flow · formule ${opts.plan === "premium" ? "Premium" : "Essentiel"}${hosts ? ` · ${hosts}` : ""}`,
    customer_email: opts.email,
    customer_name: hosts || opts.email.split("@")[0],
    return_url: `${opts.appUrl}/paiement/retour?paiement=${pay.id}`,
    metadata: { payment_id: pay.id, event_id: ev.id, plan: opts.plan },
  });
  await admin.from("payments").update({ provider_session_id: session.id }).eq("id", pay.id);
  if (!session.checkout_url) throw new PaymentError(502, "SasPay n'a pas fourni de page de paiement");
  return session.checkout_url;
}

export type ConfirmResult =
  | { status: "paye"; eventId: string; slug: string }
  | { status: "en_attente" }
  | { status: "echec" };

/** Vérifie un paiement auprès de SasPay et publie la page si (et seulement si) il est réussi. Idempotent. */
export async function confirmPayment(paymentId: string): Promise<ConfirmResult> {
  const admin = supabaseAdmin();
  const { data: pay } = await admin
    .from("payments")
    .select("id, event_id, plan, status, provider_session_id")
    .eq("id", paymentId)
    .single();
  if (!pay) throw new PaymentError(404, "Paiement introuvable");

  const slugOf = async () => {
    const { data } = await admin.from("events").select("slug").eq("id", pay.event_id).single();
    return (data?.slug as string) ?? "";
  };
  if (pay.status === "paye") return { status: "paye", eventId: pay.event_id, slug: await slugOf() };
  if (!pay.provider_session_id) return { status: "en_attente" };

  const session = await getCheckoutStatus(pay.provider_session_id);
  if (!session.transaction_id) return { status: "en_attente" };
  if (session.transaction_status === "FAILED") return { status: "echec" };
  if (session.transaction_status !== "SUCCESS") return { status: "en_attente" };

  // Double contrôle sur la transaction elle-même (seule source de vérité).
  const check = await verifyPayment(session.transaction_id);
  if (check.status === "FAILED") return { status: "echec" };
  if (check.status !== "SUCCESS") return { status: "en_attente" };

  // Livraison une seule fois : seule la requête qui fait passer le paiement à « payé » publie.
  const { data: claimed } = await admin
    .from("payments")
    .update({
      status: "paye",
      transaction_id: session.transaction_id,
      charged: check.debited_amount ?? null,
      net_amount: check.net_amount ?? null,
      paid_at: new Date().toISOString(),
    })
    .eq("id", pay.id)
    .eq("status", "en_attente")
    .select("id");
  if (claimed && claimed.length > 0) {
    const { data: ev } = await admin.from("events").select("draft").eq("id", pay.event_id).single();
    const hosts = String((ev?.draft as { hosts?: string })?.hosts ?? "");
    const { data: slug, error } = await admin.rpc("publish_event_paid", {
      p_event: pay.event_id,
      p_plan: pay.plan,
      p_slug: slugify(hosts),
    });
    if (error) throw new PaymentError(500, "Paiement reçu mais publication impossible : contactez le support");
    return { status: "paye", eventId: pay.event_id, slug: slug as string };
  }
  return { status: "paye", eventId: pay.event_id, slug: await slugOf() };
}

/** Utilisé par le webhook : revérifie les paiements en attente récents (sans dépendre du format exact de l'événement). */
export async function confirmRecentPending(limit = 20) {
  const since = new Date(Date.now() - 48 * 3_600_000).toISOString();
  const { data } = await supabaseAdmin()
    .from("payments")
    .select("id")
    .eq("status", "en_attente")
    .not("provider_session_id", "is", null)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(limit);
  for (const p of data ?? []) {
    try {
      await confirmPayment(p.id as string);
    } catch {
      /* on passe au suivant ; il sera revérifié au prochain webhook ou au retour du client */
    }
  }
}
