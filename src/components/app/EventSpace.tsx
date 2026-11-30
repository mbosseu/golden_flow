"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { deleteEvent, removeRsvp, startPayment, useEvents, useRsvps, type StoredRsvp } from "@/lib/store";
import { STATUS_STYLE, summarize } from "@/lib/summary";
import { AppShell } from "./AppShell";
import { CopyLink, QrBlock, WhatsAppShare, shareMessage } from "./ShareTools";

type Tab = "apercu" | "invites" | "modifier" | "partager";
const TABS: { key: Tab; label: string }[] = [
  { key: "apercu", label: "Vue d'ensemble" },
  { key: "invites", label: "Invités" },
  { key: "modifier", label: "Modifier" },
  { key: "partager", label: "Partager" },
];

function toCsv(rows: StoredRsvp[]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const head = ["Nom", "Présence", "Personnes", "Téléphone", "Message", "Date de réponse"];
  const lines = rows.map((r) =>
    [r.name, r.attending ? "Présent" : "Absent", r.attending ? r.guests : 0, r.phone, r.message, new Date(r.createdAt).toLocaleString("fr-FR")]
      .map(esc)
      .join(";"),
  );
  // BOM + « ; » : s'ouvre correctement dans Excel en français.
  return "﻿" + [head.map(esc).join(";"), ...lines].join("\r\n");
}

function Counter({ value, label, tone }: { value: number; label: string; tone: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-black/5">
      <p className={`font-serif text-4xl ${tone}`}>{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.15em] text-muted">{label}</p>
    </div>
  );
}

function GuestRow({ r, onRemove }: { r: StoredRsvp; onRemove?: () => void }) {
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
      <span
        className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${
          r.attending ? "bg-ok/10 text-ok" : "bg-danger/10 text-danger"
        }`}
        aria-label={r.attending ? "Présent" : "Absent"}
      >
        {r.attending ? r.guests : "✕"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{r.name}</p>
        <p className="text-sm text-muted">
          {r.attending ? `Présent · ${r.guests} ${r.guests > 1 ? "personnes" : "personne"}` : "Ne viendra pas"}
          {r.phone && ` · ${r.phone}`}
        </p>
        {r.message && <p className="mt-1.5 text-sm italic text-ink/80">« {r.message} »</p>}
      </div>
      {onRemove && (
        <button type="button" onClick={onRemove} className="text-xs text-muted underline" title="Retirer cette réponse">
          Retirer
        </button>
      )}
    </li>
  );
}

/** Écran F : espace d'un événement publié. */
export function EventSpace() {
  const router = useRouter();
  const events = useEvents();
  const rsvps = useRsvps();
  const [params] = useState(() => new URLSearchParams(window.location.search));
  const id = params.get("id");
  const [success, setSuccess] = useState(params.get("succes") === "1");
  const [tab, setTab] = useState<Tab>("apercu");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"tous" | "presents" | "absents">("tous");

  const ev = events.find((e) => e.id === id);

  useEffect(() => {
    if (ev && ev.status !== "publie") router.replace(`/creer?id=${ev.id}`);
  }, [ev, router]);

  const s = ev ? summarize(ev, rsvps) : null;
  const url = ev?.slug ? `${window.location.origin}/e/${ev.slug}` : "";

  const filtered = useMemo(() => {
    if (!s) return [];
    const q = query.trim().toLowerCase();
    return s.rsvps.filter(
      (r) =>
        (filter === "tous" || (filter === "presents" ? r.attending : !r.attending)) &&
        (!q || r.name.toLowerCase().includes(q) || r.phone.includes(q)),
    );
  }, [s, query, filter]);

  if (!ev || !s) {
    return (
      <AppShell>
        <p className="font-serif text-3xl">Événement introuvable</p>
        <Link href="/tableau-de-bord" className="mt-6 inline-block text-gold-dark underline">
          Retour à mes événements
        </Link>
      </AppShell>
    );
  }

  const premium = ev.plan === "premium";

  return (
    <AppShell>
      <Link href="/tableau-de-bord" className="text-sm text-muted">
        ← Mes événements
      </Link>

      {/* Écran de succès après publication */}
      {success && (
        <div className="relative mt-4 overflow-hidden rounded-3xl bg-ink p-7 text-center text-white">
          <div className="pointer-events-none absolute inset-0 opacity-70" aria-hidden>
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                className="absolute block h-2 w-1.5 animate-bounce rounded-sm bg-gold"
                style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 90}%`, animationDelay: `${(i % 7) * 0.15}s`, transform: `rotate(${i * 25}deg)` }}
              />
            ))}
          </div>
          <div className="relative">
            <p className="text-4xl" aria-hidden>
              🎉
            </p>
            <h1 className="mt-2 font-serif text-3xl">Votre page est en ligne !</h1>
            <p className="mt-2 text-white/75">Partagez le lien à vos invités : ils pourront confirmer leur présence.</p>
            <div className="mx-auto mt-5 max-w-md space-y-3 text-left text-ink">
              <CopyLink url={url} />
              <WhatsAppShare title={s.title} url={url} big />
            </div>
            <button type="button" onClick={() => setSuccess(false)} className="mt-4 text-sm text-white/70 underline underline-offset-4">
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* En-tête de l'événement */}
      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">
            {s.type} · formule {premium ? "Premium" : "Essentiel"}
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl">{s.title}</h1>
          <p className="mt-1 text-muted first-letter:uppercase">{s.dateLabel}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[s.status]}`}>{s.status}</span>
      </div>

      {/* Onglets */}
      <nav className="no-scrollbar mt-6 flex gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-black/5" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition ${
              tab === t.key ? "bg-ink text-white" : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <section className="mt-6">
        {tab === "apercu" && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3">
              <Counter value={s.presentCount} label="Présents" tone="text-ok" />
              <Counter value={s.absentCount} label="Absents" tone="text-danger" />
              <Counter value={s.peopleCount} label="Personnes" tone="text-gold-dark" />
            </div>
            <div>
              <h2 className="mb-3 font-medium">Dernières réponses</h2>
              {s.rsvps.length === 0 ? (
                <div className="rounded-2xl bg-white p-6 text-center text-muted ring-1 ring-black/5">
                  Aucun invité n&apos;a encore répondu. Partagez votre lien !
                  <button type="button" onClick={() => setTab("partager")} className="mt-3 block w-full font-semibold text-gold-dark">
                    Partager ma page →
                  </button>
                </div>
              ) : (
                <ul className="space-y-2">
                  {s.rsvps.slice(0, 5).map((r) => (
                    <GuestRow key={r.id} r={r} />
                  ))}
                </ul>
              )}
            </div>
            <Link href={`/e/${ev.slug}`} target="_blank" className="block rounded-full border border-gold py-3.5 text-center font-semibold text-gold-dark">
              Voir ma page
            </Link>
          </div>
        )}

        {tab === "invites" &&
          (!premium ? (
            <div className="rounded-3xl bg-white p-7 text-center shadow-sm ring-1 ring-black/5">
              <p className="font-serif text-2xl">La liste des invités est dans la formule Premium</p>
              <p className="mx-auto mt-2 max-w-sm text-muted">
                Voyez qui vient, avec combien de personnes et leurs messages, et exportez la liste pour le traiteur.
              </p>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const r = await startPayment(ev.id, "premium");
                    if ("url" in r) window.location.assign(r.url);
                  } catch (e) {
                    alert((e as Error).message);
                  }
                }}
                className="mt-5 rounded-full bg-gold px-7 py-3.5 font-semibold text-white"
              >
                Passer en Premium · +6 000 FCFA
              </button>
            </div>
          ) : (
            <div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher un nom ou un numéro"
                  className="flex-1 rounded-xl border border-black/10 bg-white px-4 py-3 outline-none focus:border-gold"
                />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as typeof filter)}
                  className="rounded-xl border border-black/10 bg-white px-4 py-3"
                  aria-label="Filtrer"
                >
                  <option value="tous">Tous ({s.rsvps.length})</option>
                  <option value="presents">Présents ({s.presentCount})</option>
                  <option value="absents">Absents ({s.absentCount})</option>
                </select>
              </div>
              <div className="mt-3 flex justify-end">
                <a
                  href={`data:text/csv;charset=utf-8,${encodeURIComponent(toCsv(s.rsvps))}`}
                  download={`invites-${ev.slug}.csv`}
                  className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium"
                >
                  Exporter (Excel)
                </a>
              </div>
              {filtered.length === 0 ? (
                <p className="mt-6 text-center text-muted">{s.rsvps.length === 0 ? "Aucune réponse pour l'instant." : "Aucun résultat."}</p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {filtered.map((r) => (
                    <GuestRow
                      key={r.id}
                      r={r}
                      onRemove={() => confirm(`Retirer la réponse de ${r.name} ?`) && removeRsvp(r.id)}
                    />
                  ))}
                </ul>
              )}
            </div>
          ))}

        {tab === "modifier" && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <p className="font-serif text-2xl">Modifier la page</p>
              <p className="mt-2 text-muted">Changez un horaire, ajoutez des photos… Les modifications sont en ligne dès l&apos;enregistrement.</p>
              <Link href={`/creer?id=${ev.id}`} className="mt-5 inline-block rounded-full bg-gold px-7 py-3.5 font-semibold text-white">
                Ouvrir l&apos;assistant
              </Link>
            </div>
            <div className="rounded-3xl p-6 ring-1 ring-danger/30">
              <p className="font-medium text-danger">Supprimer l&apos;événement</p>
              <p className="mt-1 text-sm text-muted">La page ne sera plus accessible. Cette action est définitive.</p>
              <button
                type="button"
                onClick={() => {
                  if (confirm("Supprimer définitivement cet événement et sa page ?")) {
                    deleteEvent(ev.id);
                    router.replace("/tableau-de-bord");
                  }
                }}
                className="mt-3 rounded-full border border-danger px-5 py-2.5 text-sm font-semibold text-danger"
              >
                Supprimer
              </button>
            </div>
          </div>
        )}

        {tab === "partager" && (
          <div className="space-y-4">
            <CopyLink url={url} />
            <WhatsAppShare title={s.title} url={url} big />
            <QrBlock url={url} fileName={ev.slug ?? "invitation"} />
            <div className="rounded-2xl bg-white p-4 ring-1 ring-black/10">
              <p className="font-medium">Message prêt à copier</p>
              <textarea readOnly rows={5} value={shareMessage(s.title, url)} className="mt-2 w-full resize-none rounded-xl bg-cream p-3 text-sm" />
            </div>
          </div>
        )}
      </section>
    </AppShell>
  );
}
