import { draftToEvent, emptyDraft, type Draft } from "./draft";
import { getEvent, type InvitationEvent } from "./event";
import { supabasePublic } from "./supabase";

/**
 * Page d'invitation à afficher pour une adresse : exemple intégré, ou page publiée lue dans Supabase
 * (fonction public_event : ne renvoie que les pages publiées, sans données privées).
 */
export async function loadPublicEvent(slug: string): Promise<InvitationEvent | undefined> {
  const demo = getEvent(slug);
  if (demo) return demo;
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) return undefined;
  const sb = supabasePublic();
  if (!sb) return undefined;
  const { data, error } = await sb.rpc("public_event", { p_slug: slug });
  const row = (data as { id: string; slug: string; plan: string | null; draft: Partial<Draft> }[] | null)?.[0];
  if (error || !row) return undefined;
  return {
    ...draftToEvent({ ...emptyDraft(), ...row.draft }, row.slug),
    id: row.id,
    rsvpEnabled: row.plan === "premium",
  };
}
