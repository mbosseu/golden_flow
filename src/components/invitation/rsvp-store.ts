"use client";

import { useSyncExternalStore } from "react";

// Réponse de l'invité gardée sur son téléphone (démo).
// TODO (phase 3) : la réponse sera aussi enregistrée dans Supabase.

const EVENT = "gf-rsvp-change";
const key = (slug: string) => `gf-rsvp-${slug}`;

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function read(slug: string): string | null {
  try {
    return localStorage.getItem(key(slug));
  } catch {
    return null;
  }
}

/** Renvoie la réponse enregistrée (texte JSON), null si aucune, undefined côté serveur. */
export function useSavedRsvp(slug: string): string | null | undefined {
  return useSyncExternalStore(
    subscribe,
    () => read(slug),
    () => undefined,
  );
}

export function saveRsvp(slug: string, value: unknown) {
  try {
    localStorage.setItem(key(slug), JSON.stringify(value));
  } catch {
    /* stockage indisponible */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function clearRsvp(slug: string) {
  try {
    localStorage.removeItem(key(slug));
  } catch {
    /* stockage indisponible */
  }
  window.dispatchEvent(new Event(EVENT));
}
