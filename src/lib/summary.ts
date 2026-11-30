import { emptyDraft, EVENT_TYPES, zonedToIso } from "./draft";
import { formatDate } from "./event";
import type { StoredEvent, StoredRsvp } from "./store";

export type DisplayStatus = "Brouillon" | "Publié" | "Terminé";

export function summarize(ev: StoredEvent, rsvps: StoredRsvp[]) {
  const d = { ...emptyDraft(), ...ev.draft };
  const start = d.date ? zonedToIso(d.date, d.time, d.timeZone) : null;
  const ended = start ? new Date(start).getTime() + 24 * 3_600_000 < Date.now() : false;
  const status: DisplayStatus = ev.status !== "publie" ? "Brouillon" : ended ? "Terminé" : "Publié";
  const mine = ev.slug ? rsvps.filter((r) => r.slug === ev.slug) : [];
  const yes = mine.filter((r) => r.attending);
  return {
    title: d.hosts.trim() || "Événement sans titre",
    type: EVENT_TYPES.find((t) => t.key === d.type)?.label ?? "Événement",
    dateLabel: start ? formatDate(start, d.timeZone, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Date à définir",
    cover: (d.photos.find((p) => p.id === d.coverId) ?? d.photos[0])?.dataUrl,
    status,
    rsvps: mine,
    presentCount: yes.length,
    peopleCount: yes.reduce((n, r) => n + (r.guests || 1), 0),
    absentCount: mine.length - yes.length,
  };
}

export const STATUS_STYLE: Record<DisplayStatus, string> = {
  Brouillon: "bg-white text-muted",
  Publié: "bg-ok text-white",
  Terminé: "bg-gold text-white",
};
