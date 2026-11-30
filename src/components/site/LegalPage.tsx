import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "./SiteChrome";

/** Mise en page des pages légales. Les passages entre [crochets] sont à compléter avant le lancement. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-14">
        <h1 className="font-serif text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-2 text-sm text-muted">Dernière mise à jour : {updated}</p>
        <p className="mt-6 rounded-xl bg-gold-soft/50 p-4 text-sm">
          Modèle à faire relire avant le lancement : les éléments entre [crochets] dépendent du statut juridique choisi.
        </p>
        <div className="mt-8 space-y-6 leading-relaxed text-ink/85 [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
