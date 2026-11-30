"use client";

import Link from "next/link";
import { useEvents, useRsvps } from "@/lib/store";
import { STATUS_STYLE, summarize } from "@/lib/summary";
import { AppShell } from "./AppShell";

/** Écran C : « Mes événements ». */
export function Dashboard() {
  const events = useEvents();
  const rsvps = useRsvps();

  return (
    <AppShell>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-3xl sm:text-4xl">Mes événements</h1>
        <Link href="/creer" className="shrink-0 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-gold/30">
          + Nouvel événement
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-white p-10 text-center shadow-sm ring-1 ring-black/5">
          <div className="text-5xl" aria-hidden>
            💌
          </div>
          <p className="mt-4 font-serif text-2xl">Créez votre première invitation</p>
          <p className="mx-auto mt-2 max-w-sm text-muted">En 10 minutes : le programme, le lieu, la tenue, les photos. Vous la voyez avant de payer.</p>
          <Link href="/creer" className="mt-6 inline-block rounded-full bg-gold px-7 py-4 font-semibold text-white">
            Commencer
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {events.map((ev) => {
            const s = summarize(ev, rsvps);
            const href = ev.status === "publie" ? `/tableau-de-bord/evenement?id=${ev.id}` : `/creer?id=${ev.id}`;
            return (
              <li key={ev.id}>
                <Link href={href} className="block overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 transition hover:shadow-md">
                  <div className="relative h-36">
                    {s.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.cover} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-[radial-gradient(ellipse_at_top,#7a5c25_0%,#2a2418_70%)]" />
                    )}
                    <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[s.status]}`}>
                      {s.status}
                    </span>
                  </div>
                  <div className="p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">{s.type}</p>
                    <p className="mt-1 font-serif text-2xl">{s.title}</p>
                    <p className="mt-1 text-sm text-muted first-letter:uppercase">{s.dateLabel}</p>
                    <p className="mt-3 text-sm font-medium">
                      {ev.status === "publie"
                        ? `${s.peopleCount} ${s.peopleCount > 1 ? "personnes présentes" : "personne présente"}`
                        : "Continuer la création →"}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
