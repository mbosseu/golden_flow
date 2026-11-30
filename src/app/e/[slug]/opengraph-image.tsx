import { ACCENTS, DEMO_EVENTS, formatDate } from "@/lib/event";
import { loadPublicEvent } from "@/lib/public-event";
import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "Invitation Golden Flow";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return DEMO_EVENTS.map((e) => ({ slug: e.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ev = await loadPublicEvent(slug);
  if (!ev) {
    return ogImage({ kicker: "Vous êtes invités", title: "Une invitation pour vous", detail: "Ouvrez le lien pour tout savoir" });
  }
  const date = formatDate(ev.mainDate, ev.timeZone, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return ogImage({
    kicker: ev.invitationLine.replace(/ de$| par$/, ""),
    title: ev.hosts,
    detail: [`${date.charAt(0).toUpperCase()}${date.slice(1)}`, ev.city].filter(Boolean).join(" · "),
    accent: ACCENTS[ev.accent ?? "or"].main,
  });
}
