// Client SasPay — À UTILISER UNIQUEMENT CÔTÉ SERVEUR (routes /api).
// Spécification : https://docs.saspay.me/api-reference/openapi.json — aucun champ inventé.
// La clé n'est jamais renvoyée au navigateur ni écrite dans les journaux.

const BASE = "https://api.saspay.me/api/v1";

export const saspayConfigured = () => Boolean(process.env.SASPAY_API_KEY);

export class SasPayError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit & { idempotencyKey?: string } = {}): Promise<T> {
  const key = process.env.SASPAY_API_KEY;
  if (!key) throw new SasPayError(503, "not_configured", "SasPay n'est pas configuré");
  const headers: Record<string, string> = {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (init.idempotencyKey) headers["Idempotency-Key"] = init.idempotencyKey;
  const res = await fetch(`${BASE}${path}`, { ...init, headers, cache: "no-store" });
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }
  if (!res.ok) {
    const b = body as { code?: string; message?: string; error?: { code?: string; message?: string } } | null;
    const code = b?.error?.code ?? b?.code ?? String(res.status);
    const message = b?.error?.message ?? b?.message ?? `Erreur SasPay ${res.status}`;
    // 401 clé invalide · 403 droits/compte · 404 introuvable · 409 conflit · 422 impossible · 429 trop d'appels
    throw new SasPayError(res.status, code, message);
  }
  // Certaines réponses sont enveloppées dans { success, data, code }.
  const env = body as { success?: boolean; data?: unknown } | null;
  return (env && typeof env === "object" && "data" in env && env.success !== undefined ? env.data : body) as T;
}

export type CheckoutSession = {
  id: string;
  slug: string;
  checkout_url: string;
  amount: string;
  currency: string;
  status: string;
};

/** POST /checkout-sessions/ — champs requis : amount, currency, customer_email, customer_name. */
export function createCheckoutSession(input: {
  amount: string; // chaîne décimale, ex. "6000.00"
  currency: string;
  description: string;
  customer_email: string;
  customer_name: string;
  return_url: string;
  metadata: Record<string, string>;
}) {
  return call<CheckoutSession>("/checkout-sessions/", { method: "POST", body: JSON.stringify(input) });
}

export type CheckoutStatus = {
  id: string;
  status: string; // ex. "PENDING", "PAID"
  transaction_id: string | null;
  transaction_status: string | null; // "PENDING" | "SUCCESS" | "FAILED"
};

/** GET /checkout-sessions/{id}/status/ */
export function getCheckoutStatus(id: string) {
  return call<CheckoutStatus>(`/checkout-sessions/${encodeURIComponent(id)}/status/`);
}

export type PaymentVerification = {
  id: string;
  status: string; // "PENDING" | "SUCCESS" | "FAILED"
  debited_amount?: string;
  net_amount?: string;
  currency?: string;
};

/** GET /payments/{payment_id}/verify/ — seule source de vérité avant de livrer. */
export function verifyPayment(paymentId: string) {
  return call<PaymentVerification>(`/payments/${encodeURIComponent(paymentId)}/verify/`);
}
