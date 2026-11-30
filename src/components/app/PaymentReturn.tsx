"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { checkPayment } from "@/lib/store";

type View = "verification" | "attente" | "echec";

/** Retour depuis la page SasPay : on vérifie le paiement côté serveur avant d'annoncer quoi que ce soit. */
export function PaymentReturn() {
  const router = useRouter();
  const [paymentId] = useState(() => new URLSearchParams(window.location.search).get("paiement"));
  const [view, setView] = useState<View>("verification");

  useEffect(() => {
    if (!paymentId) return;
    let stop = false;
    let tries = 0;
    const tick = async () => {
      tries += 1;
      const r = await checkPayment(paymentId);
      if (stop) return;
      if (r.status === "paye") {
        router.replace(`/tableau-de-bord/evenement?id=${r.eventId}&succes=1`);
        return;
      }
      if (r.status === "echec") {
        setView("echec");
        return;
      }
      if (tries >= 3) setView("attente");
      // Mobile money : la confirmation peut prendre quelques minutes. On espace les vérifications.
      setTimeout(tick, tries < 10 ? 4000 : 15000);
    };
    void tick();
    return () => {
      stop = true;
    };
  }, [paymentId, router]);

  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-cream px-6 text-center">
      {!paymentId ? (
        <p className="font-serif text-3xl">Paiement introuvable</p>
      ) : view === "echec" ? (
        <>
          <p className="text-5xl" aria-hidden>
            ⚠️
          </p>
          <h1 className="mt-4 font-serif text-3xl">Le paiement n&apos;a pas abouti</h1>
          <p className="mt-3 max-w-sm text-muted">Aucun montant n&apos;a été débité pour cette tentative. Vous pouvez réessayer.</p>
          <Link href="/tableau-de-bord" className="mt-8 rounded-full bg-gold px-7 py-4 font-semibold text-white">
            Retour à mes événements
          </Link>
        </>
      ) : (
        <>
          <div className="size-12 animate-spin rounded-full border-4 border-gold-soft border-t-gold" aria-hidden />
          <h1 className="mt-6 font-serif text-3xl">{view === "verification" ? "Vérification du paiement…" : "Paiement en cours de confirmation"}</h1>
          <p className="mt-3 max-w-sm text-muted">
            {view === "verification"
              ? "Un instant, nous confirmons votre paiement auprès de SasPay."
              : "Avec le mobile money, la confirmation peut prendre quelques minutes. Gardez cette page ouverte : votre page sera publiée automatiquement."}
          </p>
          {view === "attente" && (
            <Link href="/tableau-de-bord" className="mt-8 text-sm font-medium text-gold-dark underline underline-offset-4">
              Revenir plus tard à mes événements
            </Link>
          )}
        </>
      )}
    </main>
  );
}
