// Formules (cahier des charges §5). Affichage ici ; le montant réellement encaissé vient de la table « prices » (Supabase).
export type PlanKey = "essentiel" | "premium";

export const PLANS: { key: PlanKey; name: string; price: string; fcfa: string; items: string[]; best?: boolean }[] = [
  {
    key: "essentiel",
    name: "Essentiel",
    price: "6 000 FCFA",
    fcfa: "environ 9 €",
    items: ["Page publique 12 mois", "Programme et itinéraires", "Bouton cadeau", "Partage WhatsApp et QR code"],
  },
  {
    key: "premium",
    name: "Premium",
    price: "12 000 FCFA",
    fcfa: "environ 18 €",
    items: ["Tout l'Essentiel", "Confirmations de présence", "Liste des invités en direct", "Export pour le traiteur"],
    best: true,
  },
];
