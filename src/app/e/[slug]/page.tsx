import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEMO_EVENTS, formatDate, getEvent } from "@/lib/event";
import { InvitationView } from "@/components/invitation/InvitationView";
import { LocalInvitation } from "@/components/invitation/LocalInvitation";

type Props = { params: Promise<{ slug: string }> };

// Page rendue en entier avant envoi (pas d'écran intermédiaire) : l'invité voit tout d'un coup.
export const instant = false;

// Démo : la page d'exemple est générée à l'avance. Plus tard, les pages viendront de Supabase.
export function generateStaticParams() {
  return DEMO_EVENTS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ev = getEvent(slug);
  if (!ev) return {};
  const date = formatDate(ev.mainDate, ev.timeZone, { day: "numeric", month: "long", year: "numeric" });
  const title = `${ev.hosts} vous invitent`;
  return {
    title,
    description: `${ev.type} · ${date} · ${ev.city}`,
    robots: { index: false, follow: false }, // pages privées : pas dans Google
    openGraph: { title, description: `${ev.type} · ${date} · ${ev.city}`, type: "website" },
  };
}

export default async function InvitationPage({ params }: Props) {
  const { slug } = await params;
  const ev = getEvent(slug);
  if (ev) return <InvitationView ev={ev} />;
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) notFound();
  // Mode démonstration : les pages publiées sont gardées dans le navigateur.
  return <LocalInvitation slug={slug} />;
}
