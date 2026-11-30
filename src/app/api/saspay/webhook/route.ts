import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { confirmRecentPending } from "@/lib/server/payments";

/**
 * Webhook SasPay (à déclarer dans app.saspay.me → Développeur → Webhooks, URL : /api/saspay/webhook).
 * 1. Rejette un horodatage de plus de 300 s. 2. Vérifie la signature HMAC SHA-256 sur le CORPS BRUT.
 * 3. Ne publie rien sur la seule foi du webhook : revérifie chaque paiement en attente auprès de SasPay.
 */
export async function POST(req: Request) {
  const secret = process.env.SASPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "non configuré" }, { status: 503 });

  const raw = await req.text(); // corps brut, jamais re-sérialisé
  const signature = req.headers.get("x-webhook-signature") ?? "";
  const timestamp = req.headers.get("x-webhook-timestamp") ?? "";
  const event = req.headers.get("x-webhook-event") ?? "";

  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) {
    return NextResponse.json({ error: "horodatage invalide" }, { status: 400 });
  }
  const expected = createHmac("sha256", secret).update(`${timestamp}.`).update(raw).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature.toLowerCase(), "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "signature invalide" }, { status: 401 });
  }

  // Événements de paiement : on revérifie (traitement idempotent, un événement peut arriver plusieurs fois).
  if (event.startsWith("transaction.")) {
    await confirmRecentPending();
  }
  return NextResponse.json({ received: true });
}
