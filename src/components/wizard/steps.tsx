"use client";

import { useRef, useState } from "react";
import { ACCENTS, accentStyle, formatDate, type AccentKey } from "@/lib/event";
import {
  DRESS_COLORS,
  EVENT_TYPES,
  GIFT_KINDS,
  TIMEZONES,
  uid,
  welcomeExample,
  zonedToIso,
  type Draft,
  type DraftMoment,
} from "@/lib/draft";
import { shrinkPhoto } from "@/lib/image";
import { uploadPhoto } from "@/lib/store";
import { Field, GhostButton, StepHeader, TextArea, TextInput, Toggle } from "./fields";

export type StepProps = { d: Draft; update: (patch: Partial<Draft>) => void; eventId: string };

const MAX_PHOTOS = 6;

// ---------- Étape 1 : type ----------
export function StepType({ d, update }: StepProps) {
  return (
    <>
      <StepHeader title="Quel est votre événement ?" subtitle="Nous adaptons les textes à votre célébration." />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {EVENT_TYPES.map((t) => {
          const on = d.type === t.key;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={on}
              onClick={() =>
                update({
                  type: t.key,
                  // Le mot d'accueil d'exemple suit le type tant que l'organisateur ne l'a pas modifié.
                  welcome:
                    !d.welcome || EVENT_TYPES.some((x) => welcomeExample(x.key) === d.welcome)
                      ? welcomeExample(t.key)
                      : d.welcome,
                })
              }
              className={`flex aspect-square flex-col items-center justify-center gap-3 rounded-2xl border-2 bg-white p-4 transition ${
                on ? "border-gold shadow-lg shadow-gold/20" : "border-transparent shadow-sm ring-1 ring-black/5 hover:ring-gold/50"
              }`}
            >
              <span className="text-4xl" aria-hidden>
                {t.icon}
              </span>
              <span className="font-medium">{t.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

// ---------- Étape 2 : l'essentiel ----------
export function StepEssentials({ d, update }: StepProps) {
  const type = EVENT_TYPES.find((t) => t.key === d.type);
  return (
    <>
      <StepHeader title="L'essentiel" subtitle="Ce que vos invités verront en premier." />
      <div className="space-y-5">
        <Field label="Titre de la page" hint="En général les prénoms. Utilisez « & » pour deux personnes.">
          <TextInput
            value={d.hosts}
            onChange={(e) => update({ hosts: e.target.value })}
            placeholder={type?.hostsHint ?? "Awa & Karim"}
            maxLength={60}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date">
            <TextInput type="date" value={d.date} onChange={(e) => update({ date: e.target.value })} />
          </Field>
          <Field label="Heure">
            <TextInput type="time" value={d.time} onChange={(e) => update({ time: e.target.value })} />
          </Field>
        </div>
        <Field label="Ville">
          <TextInput value={d.city} onChange={(e) => update({ city: e.target.value })} placeholder="Dakar" maxLength={60} />
        </Field>
        <Field label="Mot d'accueil" optional hint="Quelques lignes chaleureuses. Vous pouvez garder l'exemple.">
          <TextArea value={d.welcome} onChange={(e) => update({ welcome: e.target.value })} maxLength={400} />
        </Field>
        <Field label="Pays / fuseau horaire du lieu" hint="Le compte à rebours et les heures suivent l'heure locale du lieu.">
          <select
            value={d.timeZone}
            onChange={(e) => update({ timeZone: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-base"
          >
            {!TIMEZONES.some((t) => t.value === d.timeZone) && <option value={d.timeZone}>{d.timeZone}</option>}
            {TIMEZONES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </>
  );
}

// ---------- Étape 3 : programme ----------
function MomentCard({
  m,
  index,
  onChange,
  onRemove,
}: {
  m: DraftMoment;
  index: number;
  onChange: (patch: Partial<DraftMoment>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">Moment {index + 1}</span>
        <GhostButton danger onClick={onRemove}>
          Supprimer
        </GhostButton>
      </div>
      <div className="space-y-4">
        <Field label="Nom du moment">
          <TextInput value={m.name} onChange={(e) => onChange({ name: e.target.value })} placeholder="Cérémonie, réception, soirée…" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date">
            <TextInput type="date" value={m.date} onChange={(e) => onChange({ date: e.target.value })} />
          </Field>
          <Field label="Heure">
            <TextInput type="time" value={m.time} onChange={(e) => onChange({ time: e.target.value })} />
          </Field>
        </div>
        <Field label="Lieu">
          <TextInput value={m.place} onChange={(e) => onChange({ place: e.target.value })} placeholder="Nom de la salle, de la mosquée…" />
        </Field>
        <Field label="Adresse" optional hint="Sert au bouton « Itinéraire ». Sans adresse, on cherche le lieu et la ville.">
          <TextInput value={m.address} onChange={(e) => onChange({ address: e.target.value })} placeholder="Rue, quartier, ville" />
        </Field>
        <Field label="Tenue" optional>
          <TextInput value={m.dressLabel} onChange={(e) => onChange({ dressLabel: e.target.value })} placeholder="Tenue blanche, touche dorée…" />
        </Field>
        {m.dressLabel && (
          <div>
            <span className="text-sm font-medium">Couleur de la tenue</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {DRESS_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.label}
                  aria-label={c.label}
                  aria-pressed={m.dressColor === c.value}
                  onClick={() => onChange({ dressColor: c.value })}
                  className={`size-9 rounded-full ring-1 ring-black/15 transition ${
                    m.dressColor === c.value ? "outline-2 outline-offset-2 outline-gold" : ""
                  }`}
                  style={{ background: c.value }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function StepProgram({ d, update }: StepProps) {
  const setMoment = (id: string, patch: Partial<DraftMoment>) =>
    update({ moments: d.moments.map((m) => (m.id === id ? { ...m, ...patch } : m)) });

  return (
    <>
      <StepHeader title="Le programme" subtitle="Chaque moment avec son heure, son lieu et sa tenue." />
      <div className="space-y-4">
        {d.moments.map((m, i) => (
          <MomentCard
            key={m.id}
            m={m}
            index={i}
            onChange={(p) => setMoment(m.id, p)}
            onRemove={() => update({ moments: d.moments.filter((x) => x.id !== m.id) })}
          />
        ))}
        <button
          type="button"
          onClick={() =>
            update({
              moments: [
                ...d.moments,
                {
                  id: uid(),
                  name: "",
                  date: d.moments.at(-1)?.date || d.date,
                  time: "",
                  place: "",
                  address: "",
                  dressLabel: "",
                  dressColor: "#ffffff",
                },
              ],
            })
          }
          className="w-full rounded-2xl border-2 border-dashed border-gold/50 py-5 font-medium text-gold-dark transition hover:bg-gold-soft/30"
        >
          + Ajouter un moment
        </button>
      </div>
    </>
  );
}

// ---------- Étape 4 : photos ----------
export function StepPhotos({ d, update, eventId }: StepProps) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const coverId = d.coverId ?? d.photos[0]?.id ?? null;

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const room = MAX_PHOTOS - d.photos.length;
    const chosen = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, room);
    if (files.length > room) setError(`Maximum ${MAX_PHOTOS} photos : les suivantes n'ont pas été ajoutées.`);
    setBusy(true);
    try {
      const added = [];
      // Chaque photo est réduite puis envoyée dans Supabase Storage ; on garde son adresse.
      for (const f of chosen) {
        const id = uid();
        added.push({ id, dataUrl: await uploadPhoto(eventId, id, await shrinkPhoto(f)) });
      }
      const photos = [...d.photos, ...added];
      update({ photos, coverId: d.coverId ?? photos[0]?.id ?? null });
    } catch {
      setError("Une photo n'a pas pu être envoyée. Vérifiez votre connexion, ou essayez une photo JPEG ou PNG.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= d.photos.length) return;
    const photos = [...d.photos];
    [photos[i], photos[j]] = [photos[j], photos[i]];
    update({ photos });
  }

  return (
    <>
      <StepHeader title="Vos photos" subtitle={`Jusqu'à ${MAX_PHOTOS} photos. La photo de couverture s'affiche en grand en haut de la page.`} />
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />

      {d.photos.length < MAX_PHOTOS && (
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold/50 bg-white py-10 text-gold-dark transition hover:bg-gold-soft/30 disabled:opacity-60"
        >
          <span className="text-3xl" aria-hidden>
            +
          </span>
          <span className="mt-1 font-medium">{busy ? "Envoi des photos…" : "Ajouter des photos"}</span>
          <span className="mt-1 text-xs text-muted">
            {d.photos.length}/{MAX_PHOTOS}
          </span>
        </button>
      )}
      {error && (
        <p className="mt-3 text-sm text-danger" role="alert">
          {error}
        </p>
      )}

      {d.photos.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {d.photos.map((p, i) => {
            const isCover = p.id === coverId;
            return (
              <li key={p.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                <div className="relative aspect-[3/4]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.dataUrl} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                  {isCover && (
                    <span className="absolute left-2 top-2 rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-white">
                      Couverture
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between px-1 py-1">
                  <div className="flex">
                    <GhostButton onClick={() => move(i, -1)}>◀</GhostButton>
                    <GhostButton onClick={() => move(i, 1)}>▶</GhostButton>
                  </div>
                  <GhostButton
                    danger
                    onClick={() => {
                      const photos = d.photos.filter((x) => x.id !== p.id);
                      update({ photos, coverId: isCover ? (photos[0]?.id ?? null) : d.coverId });
                    }}
                  >
                    ✕
                  </GhostButton>
                </div>
                {!isCover && (
                  <button
                    type="button"
                    onClick={() => update({ coverId: p.id })}
                    className="w-full border-t border-black/5 py-2 text-xs font-medium text-gold-dark"
                  >
                    Mettre en couverture
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {d.photos.length === 0 && (
        <p className="mt-4 text-center text-sm text-muted">Pas de photo pour l&apos;instant ? Vous pourrez en ajouter plus tard.</p>
      )}
    </>
  );
}

// ---------- Étape 5 : cadeaux et contact ----------
export function StepGifts({ d, update }: StepProps) {
  return (
    <>
      <StepHeader
        title="Cadeaux et contact"
        subtitle="Les invités envoient leurs cadeaux directement sur vos comptes : Golden Flow ne touche pas cet argent."
      />
      <div className="space-y-4">
        <Toggle checked={d.giftsEnabled} onChange={(v) => update({ giftsEnabled: v })} label="Activer les cadeaux" />
        {d.giftsEnabled && (
          <>
            <Field label="Message" optional>
              <TextArea rows={2} value={d.giftsIntro} onChange={(e) => update({ giftsIntro: e.target.value })} maxLength={200} />
            </Field>
            {d.gifts.map((g) => {
              const kind = GIFT_KINDS.find((k) => k.key === g.kind);
              return (
                <div key={g.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                  <div className="flex items-center gap-2">
                    <select
                      value={g.kind}
                      onChange={(e) =>
                        update({ gifts: d.gifts.map((x) => (x.id === g.id ? { ...x, kind: e.target.value as typeof g.kind } : x)) })
                      }
                      className="flex-1 rounded-xl border border-black/10 bg-white px-3 py-2.5"
                      aria-label="Moyen de paiement"
                    >
                      {GIFT_KINDS.map((k) => (
                        <option key={k.key} value={k.key}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                    <GhostButton danger onClick={() => update({ gifts: d.gifts.filter((x) => x.id !== g.id) })}>
                      Retirer
                    </GhostButton>
                  </div>
                  <TextInput
                    value={g.value}
                    onChange={(e) => update({ gifts: d.gifts.map((x) => (x.id === g.id ? { ...x, value: e.target.value } : x)) })}
                    placeholder={kind?.hint}
                    aria-label="Numéro ou lien"
                  />
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => update({ gifts: [...d.gifts, { id: uid(), kind: "wave", value: "" }] })}
              className="w-full rounded-2xl border-2 border-dashed border-gold/50 py-4 font-medium text-gold-dark transition hover:bg-gold-soft/30"
            >
              + Ajouter un moyen (Wave, Orange Money, PayPal…)
            </button>
          </>
        )}
        <div className="pt-4">
          <Field label="Numéro WhatsApp de contact" optional hint="Avec l'indicatif du pays, ex. +221 77 123 45 67. Les invités pourront vous écrire.">
            <TextInput type="tel" value={d.whatsapp} onChange={(e) => update({ whatsapp: e.target.value })} placeholder="+221 77 123 45 67" />
          </Field>
        </div>
      </div>
    </>
  );
}

// ---------- Étape 6 : style ----------
const TEMPLATES = [
  { key: "eclat", name: "Éclat", desc: "Crème et doré, grandes photos", ready: true },
  { key: "wax", name: "Wax", desc: "Motifs colorés, couleurs vives", ready: true },
  { key: "epure", name: "Épuré", desc: "Blanc, aéré, une couleur", ready: true },
] as const;

export function StepStyle({ d, update }: StepProps) {
  const cover = d.photos.find((p) => p.id === d.coverId) ?? d.photos[0];
  const dateLabel = d.date
    ? formatDate(zonedToIso(d.date, d.time, d.timeZone), d.timeZone, { day: "numeric", month: "long", year: "numeric" })
    : "";

  return (
    <>
      <StepHeader title="Le style" subtitle="Choisissez un modèle et une couleur. L'aperçu change en direct." />

      {/* Mini-aperçu de la couverture */}
      <div
        style={accentStyle(d.accent)}
        className="relative mb-6 flex h-56 flex-col items-center justify-center overflow-hidden rounded-2xl text-center text-white shadow-lg"
      >
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover.dataUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#7a5c25_0%,#2a2418_55%,#141310_100%)]" />
        )}
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gold-soft">Vous êtes invités</p>
          <p className="mt-2 font-serif text-3xl">{d.hosts || "Vos prénoms"}</p>
          <p className="mt-1 font-serif text-sm italic text-white/85">{dateLabel}</p>
          <span className="mx-auto mt-3 block h-0.5 w-12 bg-gold" />
        </div>
      </div>

      <h2 className="mb-3 font-medium">Modèle</h2>
      <div className="grid grid-cols-3 gap-3">
        {TEMPLATES.map((t) => {
          const on = d.template === t.key;
          return (
            <button
              key={t.key}
              type="button"
              disabled={!t.ready}
              onClick={() => update({ template: t.key })}
              aria-pressed={on}
              className={`relative rounded-2xl border-2 bg-white p-3 text-left transition disabled:opacity-55 ${
                on ? "border-gold" : "border-transparent ring-1 ring-black/5"
              }`}
            >
              <span className="block font-serif text-lg">{t.name}</span>
              <span className="mt-1 block text-xs text-muted">{t.desc}</span>
              {!t.ready && (
                <span className="mt-2 inline-block rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted">
                  Bientôt
                </span>
              )}
            </button>
          );
        })}
      </div>

      <h2 className="mb-3 mt-7 font-medium">Couleur</h2>
      <div className="flex flex-wrap gap-3">
        {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => update({ accent: k })}
            aria-pressed={d.accent === k}
            className="flex flex-col items-center gap-1.5"
          >
            <span
              className={`size-11 rounded-full ring-1 ring-black/10 transition ${
                d.accent === k ? "outline-2 outline-offset-2 outline-ink" : ""
              }`}
              style={{ background: ACCENTS[k].main }}
            />
            <span className="text-xs text-muted">{ACCENTS[k].label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
