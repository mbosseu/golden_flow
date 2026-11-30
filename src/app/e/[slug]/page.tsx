import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEMO_EVENTS, formatDate } from "@/lib/event";
import { loadPublicEvent } from "@/lib/public-event";
import { InvitationView } from "@/components/invitation/InvitationView";

type Props = { params: Promise<{ slug: string }> };

// Page rendue en entier avant envoi (pas d'écran intermédiaire) : l'invité voit tout d'un coup.
export const instant = false;

// Les exemples sont générés à l'avance ; les pages des clients sont lues dans Supabase à la demande.
export function generateStaticParams() {
  return DEMO_EVENTS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ev = await loadPublicEvent(slug);
  if (!ev) return { title: "Invitation introuvable", robots: { index: false, follow: false } };
  const date = formatDate(ev.mainDate, ev.timeZone, { day: "numeric", month: "long", year: "numeric" });
  const title = `Invitation · ${ev.hosts}`;
  const description = [ev.type, date, ev.city].filter(Boolean).join(" · ");
  return {
    title,
    description,
    robots: { index: false, follow: false }, // pages privées : pas dans Google
    openGraph: { title, description, type: "website" },
  };
}

export default async function InvitationPage({ params }: Props) {
  const { slug } = await params;
  const ev = await loadPublicEvent(slug);
  if (!ev) notFound();
  return <InvitationView ev={ev} />;
}
