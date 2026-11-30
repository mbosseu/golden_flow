"use client";

import { useState } from "react";
import { IconCalendar, IconCheck } from "@/components/icons";
import { addRsvp } from "@/lib/store";
import { clearRsvp, saveRsvp, useSavedRsvp } from "./rsvp-store";

type Answer = { attending: boolean; name: string; phone: string; guests: number; message: string };

function parse(raw: string | null | undefined): Answer | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Answer;
  } catch {
    return null;
  }
}

/** Fichier .ics pour « Ajouter à mon agenda ». */
function icsHref(title: string, startIso: string, place: string) {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = new Date(startIso);
  const end = new Date(start.getTime() + 6 * 3_600_000);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Golden Flow//FR",
    "BEGIN:VEVENT",
    `UID:${start.getTime()}@goldenflow`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${title}`,
    `LOCATION:${place}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

export function RsvpForm({
  slug,
  eventId,
  calendarTitle,
  calendarStart,
  calendarPlace,
}: {
  slug: string;
  eventId?: string; // absent pour les exemples : la réponse reste alors sur l'appareil
  calendarTitle: string;
  calendarStart: string;
  calendarPlace: string;
}) {
  const [attending, setAttending] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const sent = parse(useSavedRsvp(slug));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    if (attending === null) return setError("Indiquez si vous venez.");
    if (name.length < 2) return setError("Indiquez votre nom.");
    const answer: Answer = {
      attending,
      name,
      phone: String(f.get("phone") ?? "").trim(),
      guests: attending ? guests : 0,
      message: String(f.get("message") ?? "").trim(),
    };
    if (eventId) {
      setSending(true);
      try {
        await addRsvp({ ...answer, eventId });
      } catch {
        setSending(false);
        return setError("L'envoi a échoué. Vérifiez votre connexion et réessayez.");
      }
      setSending(false);
    }
    // On garde aussi la réponse sur l'appareil, pour afficher « Merci » au prochain passage.
    saveRsvp(slug, answer);
  }

  if (sent) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-black/5">
        <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-ok/10 text-ok">
          <IconCheck />
        </div>
        <p className="font-serif text-2xl">Merci {sent.name.split(" ")[0]} !</p>
        <p className="mt-2 text-muted">
          {sent.attending
            ? `Votre réponse est enregistrée : ${sent.guests} ${sent.guests > 1 ? "personnes" : "personne"}.`
            : "Votre réponse est enregistrée. Vous nous manquerez !"}
        </p>
        {sent.attending && (
          <a
            href={icsHref(calendarTitle, calendarStart, calendarPlace)}
            download="invitation.ics"
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold px-5 py-3 text-sm font-medium text-gold-dark"
          >
            <IconCalendar /> Ajouter à mon agenda
          </a>
        )}
        {eventId ? (
          <p className="mt-4 text-xs text-muted">Pour changer votre réponse, contactez les organisateurs.</p>
        ) : (
          <button
            type="button"
            onClick={() => {
              setAttending(null);
              clearRsvp(slug);
            }}
            className="mt-4 block w-full text-sm text-muted underline underline-offset-4"
          >
            Modifier ma réponse
          </button>
        )}
      </div>
    );
  }

  const choice = (value: boolean, label: string) => (
    <button
      type="button"
      onClick={() => {
        setAttending(value);
        setError("");
      }}
      aria-pressed={attending === value}
      className={`rounded-xl border px-4 py-4 text-base font-medium transition ${
        attending === value
          ? "border-gold bg-gold text-white shadow-md shadow-gold/30"
          : "border-black/10 bg-white text-ink hover:border-gold/60"
      }`}
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-7" noValidate>
      <div className="grid grid-cols-2 gap-3">
        {choice(true, "Oui, je viens")}
        {choice(false, "Non, je ne pourrai pas")}
      </div>

      <label className="mt-5 block text-sm font-medium">
        Votre nom
        <input
          name="name"
          autoComplete="name"
          required
          className="mt-1.5 w-full rounded-xl border border-black/10 bg-cream/60 px-4 py-3 text-base outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
          placeholder="Prénom et nom"
        />
      </label>

      <label className="mt-4 block text-sm font-medium">
        Téléphone <span className="font-normal text-muted">(facultatif)</span>
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          className="mt-1.5 w-full rounded-xl border border-black/10 bg-cream/60 px-4 py-3 text-base outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
          placeholder="+221 77 123 45 67"
        />
      </label>

      {attending !== false && (
        <div className="mt-4">
          <span className="block text-sm font-medium">Nombre de personnes (vous compris)</span>
          <div className="mt-1.5 flex items-center gap-4">
            <button
              type="button"
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              className="grid size-11 place-items-center rounded-full border border-black/10 bg-white text-xl"
              aria-label="Une personne de moins"
            >
              −
            </button>
            <span className="w-8 text-center text-xl tabular-nums" aria-live="polite">
              {guests}
            </span>
            <button
              type="button"
              onClick={() => setGuests((g) => Math.min(10, g + 1))}
              className="grid size-11 place-items-center rounded-full border border-black/10 bg-white text-xl"
              aria-label="Une personne de plus"
            >
              +
            </button>
          </div>
        </div>
      )}

      <label className="mt-4 block text-sm font-medium">
        Un mot pour les mariés <span className="font-normal text-muted">(facultatif)</span>
        <textarea
          name="message"
          rows={3}
          className="mt-1.5 w-full resize-none rounded-xl border border-black/10 bg-cream/60 px-4 py-3 text-base outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
        />
      </label>

      {error && (
        <p className="mt-3 text-sm text-danger" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="mt-6 w-full rounded-full bg-gold py-4 text-base font-semibold text-white shadow-lg shadow-gold/30 transition hover:bg-gold-dark disabled:opacity-60"
      >
        {sending ? "Envoi…" : "Envoyer ma réponse"}
      </button>
    </form>
  );
}
