import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Supabase est-il configuré (variables d'environnement présentes) ? */
export const supabaseReady = Boolean(url && key);

let browserClient: SupabaseClient | null = null;

/** Client du navigateur : garde la session de l'organisateur. */
export function supabaseBrowser(): SupabaseClient {
  if (!url || !key) throw new Error("Supabase n'est pas configuré (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY).");
  if (!browserClient) {
    browserClient = createClient(url, key, {
      auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
    });
  }
  return browserClient;
}

/** Client serveur sans session : lecture publique des pages publiées. */
export function supabasePublic(): SupabaseClient | null {
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
