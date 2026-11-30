"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { draftToEvent, emptyDraft, stepErrors } from "@/lib/draft";
import { getStoredEvent, startPayment, type Plan } from "@/lib/store";
import { InvitationView } from "@/components/invitation/InvitationView";
import { PLANS } from "@/lib/plans";

/** Écran E : la vraie page avec un filigrane « Aperçu » et le bandeau « Publier ». */
export function Preview() {
  const router = useRouter();
  const [stored] = useState(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    return id ? getStoredEvent(id) : undefined;
  });
  const [showPlans, setShowPlans] = useState(false);
  const [paying, setPaying] = useState<Plan | null>(null);
  const [payError, setPayError] = useState("");

  if (!stored) {
    return (
      <div className="flex min-h-[100svh] flex-col items-center justify-center bg-cream px-6 text-center">
        <p className="font-serif text-3xl">Aperçu introuvable</p>
        <p className="mt-3 text-muted">Cet événement n&apos;existe pas, ou il appartient à un autre compte.</p>
        <Link href="/tableau-de-bord" className="mt-8 rounded-full bg-gold px-7 py-4 font-semibold text-white">
          Mes événements
        </Link>
      </div>
    );
  }

  const draft = { ...emptyDraft(), ...stored.draft };
  const editHref = `/creer?id=${stored.id}`;
  const missing = [1, 2, 3].flatMap((s) => stepErrors(draft, s));
  if (missing.length) {
    return (
      <div className="flex min-h-[100svh] flex-col items-center justify-center bg-cream px-6 text-center">
        <p className="font-serif text-3xl">Encore quelques informations</p>
        <p className="mt-3 max-w-sm text-muted">Pour afficher l&apos;aperçu, complétez d&apos;abord :</p>
        <ul className="mt-3 space-y-1 text-sm text-danger">
          {missing.map((m) => (
            <li key={m}>• {m}</li>
          ))}
        </ul>
        <Link href={editHref} className="mt-8 rounded-full bg-gold px-7 py-4 font-semibold text-white">
          Reprendre la création
        </Link>
      </div>
    );
  }

  const ev = draftToEvent(draft, `apercu-${stored.id}`);

  async function pay(plan: Plan) {
    setPaying(plan);
    setPayError("");
    try {
      const r = await startPayment(stored!.id, plan);
      if ("url" in r) {
        window.location.assign(r.url); // page de paiement SasPay (Wave, Orange Money, MTN, carte)
        return;
      }
      router.push(`/tableau-de-bord/evenement?id=${r.published.id}&succes=1`);
    } catch (e) {
      setPaying(null);
      setPayError((e as Error).message || "Le paiement n'a pas pu démarrer. Réessayez.");
    }
  }

  return (
    <div className="relative">
      {/* Bandeau du haut */}
      <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 bg-ink/90 px-4 py-2.5 text-sm text-white backdrop-blur">
        <span>
          <strong className="font-semibold">Aperçu</strong> · vous seul voyez cette page
        </span>
        <Link href={editHref} className="shrink-0 rounded-full border border-white/30 px-3 py-1 text-xs font-medium">
          Modifier
        </Link>
      </div>

      {/* Filigrane */}
      <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden" aria-hidden>
        <span className="-rotate-30 select-none font-serif text-[22vw] font-bold uppercase tracking-widest text-black/[0.06] sm:text-[14vw]">
          Aperçu
        </span>
      </div>

      <InvitationView ev={ev} preview />

      {/* Bandeau « Publier » */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-black/5 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center gap-4 px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="font-serif text-lg leading-tight">Votre page est prête</p>
            <p className="text-xs text-muted">Publiez-la pour obtenir votre lien à partager.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowPlans(true)}
            className="shrink-0 rounded-full bg-gold px-7 py-3.5 font-semibold text-white shadow-lg shadow-gold/30"
          >
            Publier
          </button>
        </div>
      </div>

      {/* Choix de la formule */}
      {showPlans && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Choisir une formule"
          onClick={() => !paying && setShowPlans(false)}
        >
          <div className="w-full max-w-lg rounded-t-3xl bg-cream p-6 pb-8 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <h2 className="font-serif text-2xl">Choisissez votre formule</h2>
              <button type="button" onClick={() => setShowPlans(false)} className="text-2xl text-muted" aria-label="Fermer">
                ×
              </button>
            </div>
            <p className="mt-1 text-sm text-muted">Un seul paiement pour cet événement. Page en ligne 12 mois.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {PLANS.map((p) => (
                <div key={p.key} className={`relative rounded-2xl bg-white p-5 ring-1 ${p.best ? "ring-2 ring-gold" : "ring-black/10"}`}>
                  {p.best && (
                    <span className="absolute -top-3 left-5 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-white">
                      Le plus choisi
                    </span>
                  )}
                  <p className="font-serif text-xl">{p.name}</p>
                  <p className="mt-1">
                    <span className="text-2xl font-semibold">{p.price}</span> <span className="text-sm text-muted">ou {p.fcfa}</span>
                  </p>
                  <ul className="mt-3 space-y-1 text-sm">
                    {p.items.map((i) => (
                      <li key={i}>✓ {i}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    disabled={paying !== null}
                    onClick={() => pay(p.key)}
                    className="mt-4 w-full rounded-full bg-gold py-3 text-sm font-semibold text-white transition hover:bg-gold-dark disabled:opacity-60"
                  >
                    {paying === p.key ? "Redirection…" : "Payer et publier"}
                  </button>
                </div>
              ))}
            </div>
            {payError && (
              <p className="mt-4 text-center text-sm text-danger" role="alert">
                {payError}
              </p>
            )}
            <p className="mt-4 rounded-xl bg-gold-soft/50 p-3 text-center text-xs text-ink/80">
              Paiement sécurisé par SasPay : Wave, Orange Money, MTN ou carte bancaire. Votre page est publiée dès que le
              paiement est confirmé.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
