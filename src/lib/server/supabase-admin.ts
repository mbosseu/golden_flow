// Accès Supabase côté SERVEUR uniquement.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Client avec la clé secrète (service_role) : écrit les paiements et publie les pages payées. */
export function supabaseAdmin(): SupabaseClient {
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !service) throw new Error("SUPABASE_SERVICE_ROLE_KEY manquante");
  return createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Client agissant au nom de l'organisateur connecté (les règles RLS s'appliquent). */
export function supabaseAsUser(accessToken: string): SupabaseClient {
  if (!url || !anon) throw new Error("Supabase non configuré");
  return createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

/** Lit le jeton envoyé par le navigateur (en-tête Authorization: Bearer …) et renvoie l'utilisateur. */
export async function userFromRequest(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await supabaseAsUser(token).auth.getUser(token);
  if (error || !data.user) return null;
  return { user: data.user, token };
}
