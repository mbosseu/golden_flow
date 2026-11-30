// Brouillon de l'assistant de création (cahier des charges §10.3, écran D).
// Il est sauvegardé automatiquement dans le navigateur ; plus tard, aussi dans Supabase.

import type { AccentKey, GiftMethod, InvitationEvent, Moment } from "./event";

export const EVENT_TYPES = [
  { key: "mariage", label: "Mariage", icon: "💍", line: "Vous êtes invités au mariage de", hostsHint: "Awa & Karim" },
  { key: "anniversaire", label: "Anniversaire", icon: "🎂", line: "Vous êtes invités à l'anniversaire de", hostsHint: "Fatou" },
  { key: "bapteme", label: "Baptême", icon: "👶", line: "Vous êtes invités au baptême de", hostsHint: "Petit Moussa" },
  { key: "fiancailles", label: "Fiançailles", icon: "💐", line: "Vous êtes invités aux fiançailles de", hostsHint: "Aïcha & Omar" },
  { key: "religieux", label: "Religieux", icon: "🕊️", line: "Vous êtes invités à la cérémonie de", hostsHint: "Famille Diop" },
  { key: "autre", label: "Autre", icon: "✨", line: "Vous êtes invités par", hostsHint: "Votre nom" },
] as const;
export type EventTypeKey = (typeof EVENT_TYPES)[number]["key"];

export const GIFT_KINDS: { key: GiftMethod["kind"]; label: string; hint: string }[] = [
  { key: "wave", label: "Wave", hint: "+221 77 123 45 67" },
  { key: "orange-money", label: "Orange Money", hint: "+221 77 123 45 67" },
  { key: "paypal", label: "PayPal", hint: "paypal.me/votre-nom" },
  { key: "iban", label: "Virement (IBAN)", hint: "FR76 …" },
];

export const DRESS_COLORS = [
  { label: "Blanc", value: "#ffffff" },
  { label: "Noir", value: "#1c1b19" },
  { label: "Or", value: "#c9a227" },
  { label: "Bordeaux", value: "#9b2c3c" },
  { label: "Vert", value: "#1f7a5a" },
  { label: "Bleu", value: "#2c4a7a" },
  { label: "Rose", value: "#e8a0b4" },
  { label: "Beige", value: "#d8c3a5" },
];

export type DraftMoment = {
  id: string;
  name: string;
  date: string; // AAAA-MM-JJ
  time: string; // HH:MM
  place: string;
  address: string;
  dressLabel: string;
  dressColor: string;
};

export type DraftPhoto = { id: string; dataUrl: string };
export type DraftGift = { id: string; kind: GiftMethod["kind"]; value: string };

export type Draft = {
  version: 1;
  step: number; // 1 à 6
  type: EventTypeKey | "";
  hosts: string;
  date: string;
  time: string;
  timeZone: string;
  city: string;
  welcome: string;
  moments: DraftMoment[];
  photos: DraftPhoto[];
  coverId: string | null;
  giftsEnabled: boolean;
  giftsIntro: string;
  gifts: DraftGift[];
  whatsapp: string;
  template: InvitationEvent["template"];
  accent: AccentKey;
};

export const uid = () => Math.random().toString(36).slice(2, 10);

export function emptyDraft(): Draft {
  let tz = "Africa/Dakar";
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz;
  } catch {}
  return {
    version: 1,
    step: 1,
    type: "",
    hosts: "",
    date: "",
    time: "16:00",
    timeZone: tz,
    city: "",
    welcome: "",
    moments: [],
    photos: [],
    coverId: null,
    giftsEnabled: true,
    giftsIntro: "Vous ne pouvez pas venir ou souhaitez nous gâter ? Votre présence reste notre plus beau cadeau.",
    gifts: [],
    whatsapp: "",
    template: "eclat",
    accent: "or",
  };
}

export function welcomeExample(type: EventTypeKey | ""): string {
  switch (type) {
    case "mariage":
      return "Nous avons décidé de nous dire oui. Nous serions heureux de partager ce moment avec vous, entourés de ceux que nous aimons.";
    case "anniversaire":
      return "Une année de plus, ça se fête ! Venez partager ce moment avec moi.";
    case "bapteme":
      return "Notre famille s'agrandit. Nous serions heureux de vous présenter notre enfant et de célébrer ensemble.";
    case "fiancailles":
      return "Nous nous engageons l'un envers l'autre et souhaitons partager cette joie avec vous.";
    case "religieux":
      return "Nous serions honorés de votre présence pour ce moment de recueillement et de partage.";
    default:
      return "Nous serions heureux de vous compter parmi nous.";
  }
}

// ---------- Fuseaux horaires proposés (lieu de l'événement) ----------

export const TIMEZONES = [
  { value: "Africa/Dakar", label: "Sénégal, Mali, Guinée (GMT)" },
  { value: "Africa/Abidjan", label: "Côte d'Ivoire, Burkina, Togo (GMT)" },
  { value: "Africa/Lagos", label: "Bénin, Niger, Cameroun, Gabon (GMT+1)" },
  { value: "Africa/Kinshasa", label: "RD Congo – Kinshasa (GMT+1)" },
  { value: "Africa/Casablanca", label: "Maroc" },
  { value: "Africa/Algiers", label: "Algérie, Tunisie (GMT+1)" },
  { value: "Europe/Paris", label: "France, Belgique, Suisse" },
  { value: "Europe/London", label: "Royaume-Uni" },
  { value: "America/Montreal", label: "Québec" },
  { value: "America/New_York", label: "États-Unis – Est" },
  { value: "Indian/Reunion", label: "La Réunion" },
  { value: "America/Martinique", label: "Martinique, Guadeloupe" },
];

// ---------- Dates dans le fuseau du lieu ----------

function tzOffsetMinutes(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  return (asUtc - utcMs) / 60000;
}

/** "2027-02-27" + "16:00" dans "Africa/Dakar" → date ISO exacte. */
export function zonedToIso(date: string, time: string, timeZone: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const [h, mi] = (time || "00:00").split(":").map(Number);
  const guess = Date.UTC(y, (m || 1) - 1, d || 1, h || 0, mi || 0);
  let utc = guess - tzOffsetMinutes(guess, timeZone) * 60000;
  utc = guess - tzOffsetMinutes(utc, timeZone) * 60000;
  return new Date(utc).toISOString();
}

// ---------- Validation par étape ----------

export function stepErrors(d: Draft, step: number): string[] {
  const e: string[] = [];
  if (step === 1 && !d.type) e.push("Choisissez le type d'événement.");
  if (step === 2) {
    if (d.hosts.trim().length < 2) e.push("Indiquez le titre (par exemple les prénoms).");
    if (!d.date) e.push("Indiquez la date.");
    if (!d.time) e.push("Indiquez l'heure.");
    if (d.city.trim().length < 2) e.push("Indiquez la ville.");
  }
  if (step === 3) {
    if (d.moments.length === 0) e.push("Ajoutez au moins un moment au programme.");
    d.moments.forEach((m, i) => {
      if (!m.name.trim() || !m.date || !m.time || !m.place.trim())
        e.push(`Moment ${i + 1} : le nom, la date, l'heure et le lieu sont obligatoires.`);
    });
  }
  if (step === 5) {
    d.gifts.forEach((g, i) => {
      if (d.giftsEnabled && !g.value.trim()) e.push(`Moyen de cadeau ${i + 1} : indiquez le numéro ou le lien.`);
    });
    if (d.whatsapp && d.whatsapp.replace(/\D/g, "").length < 8) e.push("Le numéro WhatsApp semble incomplet.");
  }
  return e;
}

// ---------- Brouillon → page d'invitation ----------

function giftLink(g: DraftGift): string | undefined {
  if (g.kind !== "paypal") return undefined;
  const v = g.value.trim();
  if (!v) return undefined;
  return v.startsWith("http") ? v : `https://${v}`;
}

export function draftToEvent(d: Draft, slug = "apercu"): InvitationEvent {
  const type = EVENT_TYPES.find((t) => t.key === d.type) ?? EVENT_TYPES[5];
  const moments: Moment[] = d.moments
    .filter((m) => m.name && m.date && m.time)
    .map((m) => ({
      name: m.name.trim(),
      start: zonedToIso(m.date, m.time, d.timeZone),
      place: m.place.trim(),
      address: m.address.trim() || [m.place.trim(), d.city.trim()].filter(Boolean).join(", "),
      dressCode: m.dressLabel.trim() ? { label: m.dressLabel.trim(), color: m.dressColor || "#ffffff" } : undefined,
    }))
    .sort((a, b) => a.start.localeCompare(b.start));

  const cover = d.photos.find((p) => p.id === d.coverId) ?? d.photos[0];

  return {
    slug,
    template: d.template,
    accent: d.accent,
    type: type.label,
    hosts: d.hosts.trim() || type.hostsHint,
    invitationLine: type.line,
    mainDate: d.date ? zonedToIso(d.date, d.time, d.timeZone) : new Date().toISOString(),
    timeZone: d.timeZone,
    city: d.city.trim(),
    welcome: d.welcome.trim(),
    coverPhoto: cover?.dataUrl,
    photos: d.photos.map((p) => p.dataUrl),
    moments,
    gifts: {
      enabled: d.giftsEnabled,
      intro: d.giftsIntro.trim(),
      methods: d.gifts
        .filter((g) => g.value.trim())
        .map((g) => ({
          kind: g.kind,
          label: GIFT_KINDS.find((k) => k.key === g.kind)?.label ?? g.kind,
          value: g.value.trim(),
          link: giftLink(g),
        })),
    },
    whatsapp: d.whatsapp.replace(/\D/g, "") || undefined,
  };
}
