import { NextResponse } from "next/server";
import { SasPayError, saspayConfigured } from "@/lib/server/saspay";
import { PaymentError, startCheckout } from "@/lib/server/payments";
import { userFromRequest } from "@/lib/server/supabase-admin";

/** Démarre le paiement d'une publication. Renvoie { url } (page SasPay) ou { mode: "demo" } si le paiement n'est pas configuré. */
export async function POST(req: Request) {
  const auth = await userFromRequest(req);
  if (!auth) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { eventId?: string; plan?: string } | null;
  const plan = body?.plan === "premium" ? "premium" : body?.plan === "essentiel" ? "essentiel" : null;
  if (!body?.eventId || !plan) return NextResponse.json({ error: "Requête incomplète" }, { status: 400 });

  if (!saspayConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ mode: "demo" });
  }

  const appUrl = (process.env.APP_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin).replace(/\/$/, "");
  try {
    const url = await startCheckout({
      token: auth.token,
      userId: auth.user.id,
      email: auth.user.email ?? "",
      eventId: body.eventId,
      plan,
      appUrl,
    });
    return NextResponse.json({ url });
  } catch (e) {
    if (e instanceof PaymentError) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e instanceof SasPayError) {
      const message =
        e.status === 429
          ? "Trop de demandes en même temps, réessayez dans une minute."
          : e.status === 401 || e.status === 403
            ? "Le paiement est momentanément indisponible."
            : "Le paiement n'a pas pu démarrer.";
      console.error("SasPay", e.status, e.code); // jamais la clé ni le corps complet
      return NextResponse.json({ error: message }, { status: e.status === 429 ? 429 : 502 });
    }
    console.error("paiement/creer", (e as Error).message);
    return NextResponse.json({ error: "Erreur inattendue" }, { status: 500 });
  }
}
