"use client";

// Couche de données : Supabase (comptes, événements, réponses, photos).
// Les écrans lisent un cache local mis à jour en direct ; les modifications partent vers Supabase
// en arrière-plan. Les autres fichiers n'appellent que les fonctions exportées ici.

import { useSyncExternalStore } from "react";
import { emptyDraft, type Draft } from "./draft";
import { supabaseBrowser, supabaseReady } from "./supabase";
import { slugify } from "./slug";

export type Plan = "essentiel" | "premium";
export type EventStatus = "brouillon" | "publie";
export type SaveState = "ok" | "saving" | "error";

export type StoredEvent = {
  id: string;
  slug: string | null;
  status: EventStatus;
  plan: Plan | null;
  draft: Draft;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

export type StoredRsvp = {
  id: string;
  eventId: string;
  slug: string;
  attending: boolean;
  name: string;
  phone: string;
  guests: number;
  message: string;
  createdAt: string;
};

export type Session = { email: string; userId: string };

type State = {
  ready: boolean; // première lecture terminée
  session: Session | null | undefined; // undefined = pas encore connu
  events: StoredEvent[];
  rsvps: StoredRsvp[];
  save: SaveState;
};

let state: State = { ready: false, session: undefined, events: [], rsvps: [], save: "ok" };
const SERVER_STATE: State = { ready: false, session: undefined, events: [], rsvps: [], save: "ok" };
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  init();
  listeners.add(cb);
  return () => listeners.delete(cb);
}

// ---------- conversion lignes Supabase → objets de l'application ----------

type EventRow = {
  id: string;
  slug: string | null;
  status: EventStatus;
  plan: Plan | null;
  draft: Partial<Draft> | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};
type RsvpRow = {
  id: string;
  event_id: string;
  attending: boolean;
  name: string;
  phone: string;
  guests: number;
  message: string;
  created_at: string;
};

const toEvent = (r: EventRow): StoredEvent => ({
  id: r.id,
  slug: r.slug,
  status: r.status,
  plan: r.plan,
  draft: { ...emptyDraft(), ...(r.draft ?? {}) },
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  publishedAt: r.published_at,
});

function toRsvp(r: RsvpRow, events: StoredEvent[]): StoredRsvp {
  return {
    id: r.id,
    eventId: r.event_id,
    slug: events.find((e) => e.id === r.event_id)?.slug ?? "",
    attending: r.attending,
    name: r.name,
    phone: r.phone,
    guests: r.guests,
    message: r.message,
    createdAt: r.created_at,
  };
}

// ---------- démarrage : session + chargement des données ----------

let started = false;
function init() {
  if (started || typeof window === "undefined") return;
  started = true;
  if (!supabaseReady) {
    set({ ready: true, session: null });
    return;
  }
  const sb = supabaseBrowser();
  sb.auth.getSession().then(({ data }) => applySession(data.session?.user ?? null));
  sb.auth.onAuthStateChange((_event, s) => applySession(s?.user ?? null));
}

let loadedFor: string | null = null;
function applySession(user: { id: string; email?: string } | null) {
  if (!user) {
    loadedFor = null;
    set({ session: null, events: [], rsvps: [], ready: true });
    return;
  }
  if (state.session?.userId !== user.id) set({ session: { userId: user.id, email: user.email ?? "" } });
  if (loadedFor !== user.id) {
    loadedFor = user.id;
    void loadAll();
  }
}

export async function loadAll() {
  const sb = supabaseBrowser();
  const [ev, rs] = await Promise.all([
    sb.from("events").select("*").order("created_at", { ascending: false }),
    sb.from("rsvps").select("*").order("created_at", { ascending: false }),
  ]);
  const events = ((ev.data ?? []) as EventRow[]).map(toEvent);
  const rsvps = ((rs.data ?? []) as RsvpRow[]).map((r) => toRsvp(r, events));
  set({ events, rsvps, ready: true, save: ev.error || rs.error ? "error" : state.save });
}

// ---------- abonnements pour les écrans ----------

export const useStoreReady = () => useSyncExternalStore(subscribe, () => state.ready, () => false);
export const useSession = () => useSyncExternalStore(subscribe, () => state.session, () => SERVER_STATE.session);
export const useEvents = () => useSyncExternalStore(subscribe, () => state.events, () => SERVER_STATE.events);
export const useRsvps = () => useSyncExternalStore(subscribe, () => state.rsvps, () => SERVER_STATE.rsvps);
export const useSaveState = () => useSyncExternalStore(subscribe, () => state.save, () => SERVER_STATE.save);

// ---------- événements ----------

export function getStoredEvent(id: string): StoredEvent | undefined {
  return state.events.find((e) => e.id === id);
}

export function createEvent(): StoredEvent {
  const now = new Date().toISOString();
  const ev: StoredEvent = {
    id: crypto.randomUUID(),
    slug: null,
    status: "brouillon",
    plan: null,
    draft: emptyDraft(),
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
  };
  set({ events: [ev, ...state.events] });
  void supabaseBrowser()
    .from("events")
    .insert({ id: ev.id, draft: ev.draft })
    .then(({ error }) => error && set({ save: "error" }));
  return ev;
}

const timers = new Map<string, ReturnType<typeof setTimeout>>();
const pending = new Map<string, Draft>();

async function pushDraft(id: string) {
  const draft = pending.get(id);
  if (!draft) return;
  pending.delete(id);
  timers.delete(id);
  const { error } = await supabaseBrowser().from("events").update({ draft }).eq("id", id);
  set({ save: error ? "error" : pending.size ? "saving" : "ok" });
}

/** Met à jour l'écran tout de suite, envoie à Supabase 0,6 s après la dernière frappe. */
export function saveEventDraft(id: string, draft: Draft): boolean {
  set({
    events: state.events.map((e) => (e.id === id ? { ...e, draft, updatedAt: new Date().toISOString() } : e)),
    save: "saving",
  });
  pending.set(id, draft);
  clearTimeout(timers.get(id));
  timers.set(id, setTimeout(() => void pushDraft(id), 600));
  return true;
}

/** Envoie immédiatement les modifications en attente (avant une publication par exemple). */
export async function flushDrafts() {
  for (const id of [...pending.keys()]) {
    clearTimeout(timers.get(id));
    await pushDraft(id);
  }
}

export async function deleteEvent(id: string) {
  set({ events: state.events.filter((e) => e.id !== id), rsvps: state.rsvps.filter((r) => r.eventId !== id) });
  await supabaseBrowser().from("events").delete().eq("id", id);
}

export { slugify };

/**
 * Publication de DÉMONSTRATION (fonction Supabase publish_event_demo, sans paiement).
 * TODO (phase 3) : remplacer par Stripe Checkout ; la publication se fera dans le webhook.
 */
export async function publishEvent(id: string, plan: Plan): Promise<StoredEvent> {
  await flushDrafts();
  const ev = getStoredEvent(id);
  if (!ev) throw new Error("Événement introuvable");
  const { data, error } = await supabaseBrowser().rpc("publish_event_demo", {
    p_event: id,
    p_plan: plan,
    p_slug: slugify(ev.draft.hosts),
  });
  if (error) throw new Error(error.message);
  const now = new Date().toISOString();
  const updated: StoredEvent = { ...ev, slug: data as string, plan, status: "publie", publishedAt: ev.publishedAt ?? now };
  set({ events: state.events.map((e) => (e.id === id ? updated : e)) });
  return updated;
}

// ---------- photos (Supabase Storage, dossier de l'organisateur) ----------

export async function uploadPhoto(eventId: string, photoId: string, dataUrl: string): Promise<string> {
  const sb = supabaseBrowser();
  const userId = state.session?.userId;
  if (!userId) throw new Error("Non connecté");
  const blob = await (await fetch(dataUrl)).blob();
  const path = `${userId}/${eventId}/${photoId}.jpg`;
  const { error } = await sb.storage.from("photos").upload(path, blob, { contentType: "image/jpeg", upsert: true });
  if (error) throw new Error(error.message);
  return sb.storage.from("photos").getPublicUrl(path).data.publicUrl;
}

// ---------- confirmations de présence ----------

/** Réponse d'un invité (sans compte). Autorisée par Supabase seulement sur une page Premium publiée. */
export async function addRsvp(r: {
  eventId: string;
  attending: boolean;
  name: string;
  phone: string;
  guests: number;
  message: string;
}): Promise<void> {
  const { error } = await supabaseBrowser().from("rsvps").insert({
    event_id: r.eventId,
    attending: r.attending,
    name: r.name,
    phone: r.phone,
    guests: r.attending ? r.guests : 0,
    message: r.message,
  });
  if (error) throw new Error(error.message);
}

export async function removeRsvp(id: string) {
  set({ rsvps: state.rsvps.filter((r) => r.id !== id) });
  await supabaseBrowser().from("rsvps").delete().eq("id", id);
}

// ---------- connexion par lien e-mail ----------

export async function signIn(email: string, suite: string): Promise<string | null> {
  const { error } = await supabaseBrowser().auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: `${window.location.origin}/connexion?suite=${encodeURIComponent(suite)}` },
  });
  return error ? error.message : null;
}

export async function signOut() {
  await supabaseBrowser().auth.signOut();
}

// ---------- paiement (SasPay, via les routes serveur /api/paiement) ----------

async function authedPost<T>(path: string, body: unknown): Promise<{ ok: boolean; status: number; data: T }> {
  const { data } = await supabaseBrowser().auth.getSession();
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}` },
    body: JSON.stringify(body),
  });
  return { ok: res.ok, status: res.status, data: (await res.json().catch(() => ({}))) as T };
}

/**
 * Lance le paiement d'une formule. Si SasPay n'est pas encore configuré sur le serveur,
 * publie en mode démonstration (gratuit) et renvoie { published }.
 */
export async function startPayment(
  eventId: string,
  plan: Plan,
): Promise<{ url: string } | { published: StoredEvent }> {
  await flushDrafts();
  const r = await authedPost<{ url?: string; mode?: string; error?: string }>("/api/paiement/creer", { eventId, plan });
  if (r.ok && r.data.url) return { url: r.data.url };
  if (r.ok && r.data.mode === "demo") return { published: await publishEvent(eventId, plan) };
  throw new Error(r.data.error ?? "Le paiement n'a pas pu démarrer.");
}

export type PaymentCheck = { status: "paye"; eventId: string; slug: string } | { status: "en_attente" } | { status: "echec" };

export async function checkPayment(paymentId: string): Promise<PaymentCheck> {
  const r = await authedPost<PaymentCheck & { error?: string }>("/api/paiement/verifier", { paymentId });
  if (!r.ok) return { status: "en_attente" };
  if (r.data.status === "paye") await loadAll();
  return r.data;
}
