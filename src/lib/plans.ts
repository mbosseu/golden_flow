// Formules (cahier des charges §5). Prix modifiables ici sans toucher au reste du code.
export type PlanKey = "essentiel" | "premium";

export const PLANS: { key: PlanKey; name: string; price: string; fcfa: string; items: string[]; best?: boolean }[] = [
  {
    key: "essentiel",
    name: "Essentiel",
    price: "9 €",
    fcfa: "6 000 FCFA",
    items: ["Page publique 12 mois", "Programme et itinéraires", "Bouton cadeau", "Partage WhatsApp et QR code"],
  },
  {
    key: "premium",
    name: "Premium",
    price: "19 €",
    fcfa: "12 000 FCFA",
    items: ["Tout l'Essentiel", "Confirmations de présence", "Liste des invités en direct", "Export pour le traiteur"],
    best: true,
  },
];
