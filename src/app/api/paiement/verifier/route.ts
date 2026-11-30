import { NextResponse } from "next/server";
import { SasPayError } from "@/lib/server/saspay";
import { PaymentError, confirmPayment } from "@/lib/server/payments";
import { supabaseAdmin, userFromRequest } from "@/lib/server/supabase-admin";

/** Appelé par la page de retour : vérifie le paiement auprès de SasPay et publie la page s'il est réussi. */
export async function POST(req: Request) {
  const auth = await userFromRequest(req);
  if (!auth) return NextResponse.json({ error: "Connexion requise" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { paymentId?: string } | null;
  if (!body?.paymentId) return NextResponse.json({ error: "Requête incomplète" }, { status: 400 });

  try {
    const { data: pay } = await supabaseAdmin().from("payments").select("owner_id").eq("id", body.paymentId).single();
    if (!pay || pay.owner_id !== auth.user.id) return NextResponse.json({ error: "Paiement introuvable" }, { status: 404 });
    return NextResponse.json(await confirmPayment(body.paymentId));
  } catch (e) {
    if (e instanceof PaymentError) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e instanceof SasPayError) {
      console.error("SasPay", e.status, e.code);
      // On ne conclut rien : le client réessaiera, et le webhook prendra le relais.
      return NextResponse.json({ status: "en_attente" }, { status: e.status === 429 ? 429 : 200 });
    }
    console.error("paiement/verifier", (e as Error).message);
    return NextResponse.json({ error: "Erreur inattendue" }, { status: 500 });
  }
}
