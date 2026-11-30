"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { emptyDraft, stepErrors, uid, type Draft } from "@/lib/draft";
import { createEvent, getStoredEvent, saveEventDraft, useSaveState } from "@/lib/store";
import { StepEssentials, StepGifts, StepPhotos, StepProgram, StepStyle, StepType } from "./steps";

// Évite de créer deux événements quand React exécute l'initialisation deux fois (mode développement).
let createdThisLoad: string | null = null;

/** Ouvre l'événement demandé (?id=…) ou en crée un nouveau. */
function openEvent(): { id: string; draft: Draft; published: boolean; slug: string | null } {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id") ?? createdThisLoad;
  const found = id ? getStoredEvent(id) : undefined;
  if (found)
    return { id: found.id, draft: { ...emptyDraft(), ...found.draft }, published: found.status === "publie", slug: found.slug };
  const created = createEvent();
  createdThisLoad = created.id;
  window.history.replaceState(null, "", `/creer?id=${created.id}`);
  return { id: created.id, draft: created.draft, published: false, slug: null };
}

const STEPS = [
  { label: "Type", Comp: StepType },
  { label: "L'essentiel", Comp: StepEssentials },
  { label: "Programme", Comp: StepProgram },
  { label: "Photos", Comp: StepPhotos },
  { label: "Cadeaux", Comp: StepGifts },
  { label: "Style", Comp: StepStyle },
];

/** Assistant de création en 6 étapes, avec sauvegarde automatique (rendu uniquement dans le navigateur). */
export function Wizard() {
  const router = useRouter();
  const [opened] = useState(openEvent);
  const eventId = opened.id;
  const [d, setD] = useState<Draft>(opened.draft);
  const [errors, setErrors] = useState<string[]>([]);
  const saveState = useSaveState();
  const saveFailed = saveState === "error";
  const previewHref = `/creer/apercu?id=${eventId}`;

  const step = Math.min(Math.max(d.step, 1), STEPS.length);
  const { Comp } = STEPS[step - 1];

  function commit(next: Draft) {
    setD(next);
    saveEventDraft(eventId, next);
  }

  const update = (patch: Partial<Draft>) => {
    commit({ ...d, ...patch });
    if (errors.length) setErrors([]);
  };

  function goTo(n: number) {
    commit({ ...d, step: n });
    setErrors([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function next() {
    const errs = stepErrors(d, step);
    if (errs.length) {
      setErrors(errs);
      return;
    }
    if (step === 2 && d.moments.length === 0) {
      // Premier moment pré-rempli avec la date et l'heure de l'étape 2.
      commit({
        ...d,
        step: 3,
        moments: [
          {
            id: uid(),
            name: d.type === "mariage" ? "Cérémonie" : "Réception",
            date: d.date,
            time: d.time,
            place: "",
            address: "",
            dressLabel: "",
            dressColor: "#ffffff",
          },
        ],
      });
      setErrors([]);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (step === STEPS.length) {
      router.push(opened.published && opened.slug ? `/e/${opened.slug}` : previewHref);
      return;
    }
    goTo(step + 1);
  }

  return (
    <div className="flex min-h-[100svh] flex-col bg-cream">
      {/* Barre du haut */}
      <header className="sticky top-0 z-30 border-b border-black/5 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center justify-between px-5 py-3">
          <Link href="/tableau-de-bord" className="font-serif text-xl text-gold-dark">
            Golden Flow
          </Link>
          <Link href={previewHref} className="text-sm font-medium text-gold-dark underline underline-offset-4">
            Voir l&apos;aperçu
          </Link>
        </div>
        <div className="mx-auto max-w-xl px-5 pb-3">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              Étape {step} sur {STEPS.length} · {STEPS[step - 1].label}
            </span>
            <span className={saveFailed ? "text-danger" : ""}>
              {saveFailed
                ? "Sauvegarde impossible : vérifiez votre connexion"
                : saveState === "saving"
                  ? "Enregistrement…"
                  : opened.published
                    ? "Page en ligne · modifications enregistrées"
                    : "Enregistré"}
            </span>
          </div>
          <div className="mt-2 flex gap-1" aria-hidden>
            {STEPS.map((s, i) => (
              <button
                key={s.label}
                type="button"
                tabIndex={-1}
                onClick={() => i + 1 < step && goTo(i + 1)}
                className={`h-1.5 flex-1 rounded-full transition ${i < step ? "bg-gold" : "bg-black/10"}`}
              />
            ))}
          </div>
        </div>
      </header>

      {/* Contenu de l'étape */}
      <main className="mx-auto w-full max-w-xl flex-1 px-5 pb-36 pt-8">
        <Comp d={d} update={update} eventId={eventId} />

        {errors.length > 0 && (
          <ul className="mt-6 space-y-1 rounded-2xl bg-danger/5 p-4 text-sm text-danger ring-1 ring-danger/20" role="alert">
            {errors.map((e) => (
              <li key={e}>• {e}</li>
            ))}
          </ul>
        )}

        {step === 1 && (
          <button
            type="button"
            onClick={() => {
              if (confirm("Effacer tout ce que vous avez saisi pour cet événement et recommencer ?")) {
                commit(emptyDraft());
              }
            }}
            className="mt-10 block w-full text-center text-sm text-muted underline underline-offset-4"
          >
            Recommencer de zéro
          </button>
        )}
      </main>

      {/* Boutons du bas */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl gap-3 px-5 py-4">
          {step > 1 && (
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              className="rounded-full border border-black/15 bg-white px-6 py-4 font-medium"
            >
              Retour
            </button>
          )}
          <button
            type="button"
            onClick={next}
            className="flex-1 rounded-full bg-gold py-4 text-base font-semibold text-white shadow-lg shadow-gold/30 transition hover:bg-gold-dark"
          >
            {step === STEPS.length ? (opened.published ? "Voir ma page" : "Voir l'aperçu") : "Continuer"}
          </button>
        </div>
      </footer>
    </div>
  );
}
