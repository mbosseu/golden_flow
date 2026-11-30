import type { CSSProperties } from "react";
import type { InvitationEvent } from "@/lib/event";

/** Habillage de chaque modèle (cahier des charges §10.4). Toutes les sections restent identiques. */
export type Theme = {
  page: string; // fond général
  cover: "photo-plein-ecran" | "cadre-clair" | "motif-wax";
  coverText: string;
  coverKicker: string;
  countdown: "sombre" | "clair";
  altSection: string; // fond des sections paires (programme)
  card: string; // cartes du programme
  rsvpSection: string;
  quote: string; // mot d'accueil
  strip: boolean; // bandes décoratives wax entre les sections
};

export const THEMES: Record<InvitationEvent["template"], Theme> = {
  eclat: {
    page: "bg-cream",
    cover: "photo-plein-ecran",
    coverText: "text-white",
    coverKicker: "text-gold-soft",
    countdown: "sombre",
    altSection: "bg-white/70",
    card: "bg-cream shadow-sm ring-1 ring-black/5",
    rsvpSection: "bg-gold-soft/40",
    quote: "font-serif italic",
    strip: false,
  },
  wax: {
    page: "bg-[#fff6e6]",
    cover: "motif-wax",
    coverText: "text-white",
    coverKicker: "text-[#f2c14e]",
    countdown: "sombre",
    altSection: "bg-white",
    card: "bg-[#fff6e6] border-l-4 border-gold shadow-sm",
    rsvpSection: "bg-gold-soft/60",
    quote: "font-serif",
    strip: true,
  },
  epure: {
    page: "bg-white",
    cover: "cadre-clair",
    coverText: "text-ink",
    coverKicker: "text-gold-dark",
    countdown: "clair",
    altSection: "bg-[#f7f7f5]",
    card: "bg-white ring-1 ring-black/10",
    rsvpSection: "bg-[#f7f7f5]",
    quote: "font-serif italic font-normal",
    strip: false,
  },
};

/** Motif géométrique inspiré du wax (cercles et losanges), aux couleurs de l'événement. */
export const waxPattern: CSSProperties = {
  backgroundColor: "#2a1d12",
  backgroundImage: [
    "radial-gradient(circle at 25% 25%, var(--color-gold) 0 15%, transparent 16%)",
    "radial-gradient(circle at 75% 75%, #f2c14e 0 15%, transparent 16%)",
    "radial-gradient(circle at 75% 25%, #1f7a5a 0 9%, transparent 10%)",
    "radial-gradient(circle at 25% 75%, #1f7a5a 0 9%, transparent 10%)",
    "conic-gradient(from 45deg at 50% 50%, #c0613a 0 25%, transparent 0 50%, #c0613a 0 75%, transparent 0)",
  ].join(","),
  backgroundSize: "84px 84px, 84px 84px, 84px 84px, 84px 84px, 42px 42px",
};

/** Bande en dents de scie colorée. */
export const waxStrip: CSSProperties = {
  height: 14,
  backgroundImage:
    "linear-gradient(135deg, var(--color-gold) 25%, transparent 25%), linear-gradient(225deg, var(--color-gold) 25%, transparent 25%), linear-gradient(90deg, #1f7a5a, #f2c14e, #c0613a)",
  backgroundSize: "14px 14px, 14px 14px, 100% 100%",
  backgroundPosition: "0 0, 0 0, 0 0",
};
