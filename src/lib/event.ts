import type { CSSProperties } from "react";

// Modèle d'un événement (cahier des charges §7, tables evenements / temps_forts / photos / moyens_cadeau).
// Pour l'instant les données viennent d'un exemple ; plus tard elles viendront de Supabase.

/** Les 6 couleurs proposées à l'étape « Style » (cahier des charges §10.3, écran D). */
export const ACCENTS = {
  or: { label: "Or", main: "#c9a227", dark: "#a8851a", soft: "#f3e7c0" },
  bordeaux: { label: "Bordeaux", main: "#9b2c3c", dark: "#7a1f2d", soft: "#f2d9dd" },
  emeraude: { label: "Émeraude", main: "#1f7a5a", dark: "#155c43", soft: "#d3ece2" },
  nuit: { label: "Bleu nuit", main: "#2c4a7a", dark: "#1f365c", soft: "#d8e1f0" },
  terracotta: { label: "Terracotta", main: "#c0613a", dark: "#9a4a2a", soft: "#f5dccf" },
  lavande: { label: "Lavande", main: "#7a5ea8", dark: "#5f4887", soft: "#e6ddf3" },
} as const;
export type AccentKey = keyof typeof ACCENTS;

/** Variables CSS qui remplacent la couleur dorée par la couleur choisie. */
export function accentStyle(key: AccentKey = "or"): CSSProperties {
  const a = ACCENTS[key] ?? ACCENTS.or;
  return {
    ["--color-gold" as string]: a.main,
    ["--color-gold-dark" as string]: a.dark,
    ["--color-gold-soft" as string]: a.soft,
  };
}

export type Moment = {
  name: string;
  start: string; // date ISO avec fuseau, ex. "2027-02-27T10:00:00+00:00"
  place: string;
  address: string;
  dressCode?: { label: string; color: string };
};

export type GiftMethod = {
  kind: "wave" | "orange-money" | "paypal" | "iban";
  label: string;
  value: string; // numéro, IBAN ou lien
  link?: string;
};

export type InvitationEvent = {
  id?: string; // identifiant Supabase (absent pour les exemples intégrés)
  slug: string;
  template: "eclat" | "wax" | "epure";
  accent?: AccentKey; // couleur principale choisie (défaut : or)
  type: string;
  hosts: string; // "Awa & Karim"
  invitationLine: string;
  mainDate: string; // ISO, sert au compte à rebours
  timeZone: string; // fuseau du lieu de l'événement
  city: string;
  welcome: string;
  coverPhoto?: string;
  photos: string[];
  moments: Moment[];
  gifts: { enabled: boolean; intro: string; methods: GiftMethod[] };
  whatsapp?: string; // numéro international sans +, ex. "221770000000"
  rsvpEnabled?: boolean; // confirmations de présence (formule Premium) ; vrai par défaut
};

const demo: InvitationEvent = {
  slug: "awa-et-karim",
  template: "eclat",
  type: "Mariage",
  hosts: "Awa & Karim",
  invitationLine: "Vous êtes invités au mariage de",
  mainDate: "2027-02-27T16:00:00+00:00",
  timeZone: "Africa/Dakar",
  city: "Dakar",
  welcome:
    "Après sept belles années, nous avons décidé de nous dire oui. Nous serions heureux de partager ce moment avec vous, entourés de ceux que nous aimons.",
  coverPhoto: "/demo/mariage-cover.jpg",
  photos: ["/demo/mariage-cover.jpg", "/demo/mariage-galerie.jpg"],
  moments: [
    {
      name: "Cérémonie religieuse",
      start: "2027-02-27T10:00:00+00:00",
      place: "Grande Mosquée de Dakar",
      address: "Grande Mosquée de Dakar, Allées Pape Guèye Fall, Dakar",
      dressCode: { label: "Tenue traditionnelle blanche", color: "#ffffff" },
    },
    {
      name: "Réception",
      start: "2027-02-27T16:00:00+00:00",
      place: "Terrou-Bi",
      address: "Terrou-Bi, Boulevard Martin Luther King, Dakar",
      dressCode: { label: "Tenue de soirée, touche dorée", color: "#c9a227" },
    },
    {
      name: "Soirée dansante",
      start: "2027-02-27T21:00:00+00:00",
      place: "Terrou-Bi — terrasse",
      address: "Terrou-Bi, Boulevard Martin Luther King, Dakar",
      dressCode: { label: "Tenue libre et élégante", color: "#1c1b19" },
    },
  ],
  gifts: {
    enabled: true,
    intro: "Vous ne pouvez pas venir ou souhaitez nous gâter ? Votre présence reste notre plus beau cadeau.",
    methods: [
      { kind: "wave", label: "Wave", value: "+221 77 000 00 00" },
      { kind: "orange-money", label: "Orange Money", value: "+221 77 000 00 00" },
      { kind: "paypal", label: "PayPal", value: "paypal.me/exemple", link: "https://paypal.me/exemple" },
    ],
  },
  whatsapp: "221770000000",
};

const demoBirthday: InvitationEvent = {
  slug: "fatou-30-ans",
  template: "wax",
  accent: "terracotta",
  type: "Anniversaire",
  hosts: "Fatou fête ses 30 ans",
  invitationLine: "Vous êtes invités à l'anniversaire de",
  mainDate: "2027-04-17T20:00:00+00:00",
  timeZone: "Africa/Abidjan",
  city: "Abidjan",
  welcome: "Trente ans, ça se fête en grand ! Venez danser, rire et partager ce moment avec moi.",
  coverPhoto: "/demo/anniversaire-cover.jpg",
  photos: ["/demo/anniversaire-cover.jpg", "/demo/anniversaire-galerie.jpg"],
  moments: [
    {
      name: "Dîner et soirée",
      start: "2027-04-17T20:00:00+00:00",
      place: "Rooftop du Plateau",
      address: "Le Plateau, Abidjan",
      dressCode: { label: "Chic, touche terracotta", color: "#c0613a" },
    },
  ],
  gifts: { enabled: true, intro: "Votre présence suffit ! Pour ceux qui le souhaitent :", methods: [{ kind: "wave", label: "Wave", value: "+225 07 00 00 00 00" }] },
  whatsapp: "2250700000000",
};

const demoBaptism: InvitationEvent = {
  slug: "bienvenue-moussa",
  template: "epure",
  accent: "nuit",
  type: "Baptême",
  hosts: "Bienvenue Moussa",
  invitationLine: "Vous êtes invités au baptême de",
  mainDate: "2027-03-06T11:00:00+00:00",
  timeZone: "Africa/Dakar",
  city: "Thiès",
  welcome: "Notre famille s'agrandit ! Nous serions heureux de vous présenter notre fils et de célébrer ensemble.",
  coverPhoto: "/demo/bapteme-cover.jpg",
  photos: ["/demo/bapteme-cover.jpg", "/demo/bapteme-galerie.jpg"],
  moments: [
    { name: "Baptême", start: "2027-03-06T09:00:00+00:00", place: "Maison familiale", address: "Thiès, Sénégal" },
    {
      name: "Déjeuner",
      start: "2027-03-06T13:00:00+00:00",
      place: "Maison familiale",
      address: "Thiès, Sénégal",
      dressCode: { label: "Tenue traditionnelle", color: "#2c4a7a" },
    },
  ],
  gifts: { enabled: false, intro: "", methods: [] },
};

export const DEMO_EVENTS = [demo, demoBirthday, demoBaptism];
const events: Record<string, InvitationEvent> = Object.fromEntries(DEMO_EVENTS.map((e) => [e.slug, e]));

export function getEvent(slug: string): InvitationEvent | undefined {
  return events[slug];
}

export function formatDate(iso: string, timeZone: string, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("fr-FR", { timeZone, ...opts }).format(new Date(iso));
}

export function mapsUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
