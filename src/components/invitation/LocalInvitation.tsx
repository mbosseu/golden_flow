"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { draftToEvent, emptyDraft } from "@/lib/draft";
import { useEvents } from "@/lib/store";
import { InvitationView } from "./InvitationView";

function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-cream px-6 text-center">
      <p className="font-serif text-4xl">Invitation introuvable</p>
      <p className="mt-3 max-w-sm text-muted">
        Le lien est peut-être incomplet, ou la page n&apos;est plus en ligne. Vérifiez le lien reçu ou contactez les organisateurs.
      </p>
      <Link href="/" className="mt-8 text-sm font-medium text-gold-dark underline underline-offset-4">
        Découvrir Golden Flow
      </Link>
    </main>
  );
}

function Inner({ slug }: { slug: string }) {
  const events = useEvents();
  const found = events.find((e) => e.slug === slug && e.status === "publie");
  if (!found) return <NotFound />;
  return <InvitationView ev={{ ...draftToEvent({ ...emptyDraft(), ...found.draft }, slug), rsvpEnabled: found.plan === "premium" }} />;
}

/** Pages publiées en mode démonstration : lues dans le navigateur (plus tard : Supabase, côté serveur). */
export const LocalInvitation = dynamic(() => Promise.resolve(Inner), {
  ssr: false,
  loading: () => <div className="min-h-[100svh] bg-ink" />,
});
