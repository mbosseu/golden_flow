"use client";

// Couche de données LOCALE (navigateur) — remplace Supabase tant que les comptes ne sont pas créés.
// Toutes les pages passent par ces fonctions : pour brancher Supabase, on ne modifiera que ce fichier.
// Limite : les données restent dans le navigateur où elles ont été saisies.

import { useSyncExternalStore } from "react";
import { emptyDraft, type Draft } from "./draft";

export type Plan = "essentiel" | "premium";
export type EventStatus = "brouillon" | "publie";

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
  slug: string;
  attending: boolean;
  name: string;
  phone: string;
  guests: number;
  message: string;
  createdAt: string;
};

export type Session = { email: string };

const K_EVENTS = "gf-events-v1";
const K_RSVPS = "gf-rsvps-v1";
const K_SESSION = "gf-session-v1";
const K_OLD_DRAFT = "gf-draft-v1";
const CHANGE = "gf-store-change";

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// ---------- lecture / écriture brutes ----------

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(CHANGE));
    return true;
  } catch {
    return false;
  }
}

function parse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function migrateOldDraft() {
  const old = readRaw(K_OLD_DRAFT);
  if (!old || readRaw(K_EVENTS)) return;
  const draft = { ...emptyDraft(), ...parse<Partial<Draft>>(old, {}) };
  const now = new Date().toISOString();
  write(K_EVENTS, [{ id: uid(), slug: null, status: "brouillon", plan: null, draft, createdAt: now, updatedAt: now, publishedAt: null }]);
  try {
    localStorage.removeItem(K_OLD_DRAFT);
  } catch {}
}

export function allEvents(): StoredEvent[] {
  migrateOldDraft();
  return parse<StoredEvent[]>(readRaw(K_EVENTS), []);
}

function saveEvents(list: StoredEvent[]) {
  return write(K_EVENTS, list);
}

// ---------- abonnement (mise à jour automatique des écrans) ----------

function subscribe(cb: () => void) {
  window.addEventListener(CHANGE, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CHANGE, cb);
    window.removeEventListener("storage", cb);
  };
}

const cache = new Map<string, { raw: string | null; value: unknown }>();
function cached<T>(key: string, fallback: T): T {
  const raw = readRaw(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  const value = parse<T>(raw, fallback);
  cache.set(key, { raw, value });
  return value;
}

const EMPTY: never[] = [];

// Reprise de l'ancien brouillon unique (avant le multi-événements), une seule fois au chargement.
if (typeof window !== "undefined") migrateOldDraft();

export function useEvents(): StoredEvent[] {
  return useSyncExternalStore(subscribe, () => cached<StoredEvent[]>(K_EVENTS, EMPTY), () => EMPTY);
}

export function useRsvps(): StoredRsvp[] {
  return useSyncExternalStore(subscribe, () => cached<StoredRsvp[]>(K_RSVPS, EMPTY), () => EMPTY);
}

export function useSession(): Session | null | undefined {
  return useSyncExternalStore(
    subscribe,
    () => cached<Session | null>(K_SESSION, null),
    () => undefined,
  );
}

// ---------- événements ----------

export function createEvent(): StoredEvent {
  const now = new Date().toISOString();
  const ev: StoredEvent = {
    id: uid(),
    slug: null,
    status: "brouillon",
    plan: null,
    draft: emptyDraft(),
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
  };
  saveEvents([ev, ...allEvents()]);
  return ev;
}

export function getStoredEvent(id: string): StoredEvent | undefined {
  return allEvents().find((e) => e.id === id);
}

/** Renvoie false si la sauvegarde a échoué (mémoire du navigateur pleine). */
export function saveEventDraft(id: string, draft: Draft): boolean {
  const list = allEvents();
  const i = list.findIndex((e) => e.id === id);
  if (i < 0) return false;
  list[i] = { ...list[i], draft, updatedAt: new Date().toISOString() };
  return saveEvents(list);
}

export function deleteEvent(id: string) {
  saveEvents(allEvents().filter((e) => e.id !== id));
}

export function slugify(s: string): string {
  return (
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/&/g, " et ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "invitation"
  );
}

const RESERVED = new Set(["awa-et-karim", "fatou-30-ans", "bienvenue-moussa", "apercu", "creer", "admin"]);

/** Publication de DÉMONSTRATION : marque l'événement comme payé et lui donne son adresse. */
export function publishEvent(id: string, plan: Plan): StoredEvent | undefined {
  const list = allEvents();
  const i = list.findIndex((e) => e.id === id);
  if (i < 0) return undefined;
  let slug = list[i].slug;
  if (!slug) {
    const base = slugify(list[i].draft.hosts);
    slug = base;
    let n = 2;
    while (RESERVED.has(slug) || list.some((e) => e.slug === slug && e.id !== id)) slug = `${base}-${n++}`;
  }
  const now = new Date().toISOString();
  list[i] = { ...list[i], slug, plan, status: "publie", publishedAt: list[i].publishedAt ?? now, updatedAt: now };
  saveEvents(list);
  return list[i];
}

export function findEventBySlug(slug: string): StoredEvent | undefined {
  return allEvents().find((e) => e.slug === slug && e.status === "publie");
}

// ---------- confirmations de présence ----------

export function upsertRsvp(r: Omit<StoredRsvp, "id" | "createdAt"> & { id?: string }): string {
  const list = parse<StoredRsvp[]>(readRaw(K_RSVPS), []);
  const id = r.id ?? uid();
  const existing = list.findIndex((x) => x.id === id);
  const row: StoredRsvp = { ...r, id, createdAt: existing >= 0 ? list[existing].createdAt : new Date().toISOString() };
  if (existing >= 0) list[existing] = row;
  else list.unshift(row);
  write(K_RSVPS, list);
  return id;
}

export function removeRsvp(id: string) {
  write(K_RSVPS, parse<StoredRsvp[]>(readRaw(K_RSVPS), []).filter((x) => x.id !== id));
}

// ---------- session (connexion de démonstration) ----------

export function signIn(email: string) {
  write(K_SESSION, { email: email.trim().toLowerCase() });
}

export function signOut() {
  try {
    localStorage.removeItem(K_SESSION);
    window.dispatchEvent(new Event(CHANGE));
  } catch {}
}
