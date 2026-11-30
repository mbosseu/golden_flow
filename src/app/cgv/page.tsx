import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Conditions générales de vente — Golden Flow" };

export default function Cgv() {
  return (
    <LegalPage title="Conditions générales de vente" updated="30 novembre 2026">
      <h2>1. Service</h2>
      <p>
        Golden Flow permet de créer une page d&apos;invitation en ligne pour un événement (mariage, anniversaire, baptême…), de la
        partager et de recueillir les confirmations de présence des invités.
      </p>
      <h2>2. Prix et paiement</h2>
      <ul>
        <li>La création et l&apos;aperçu sont gratuits.</li>
        <li>La publication est payante, en une fois, par événement : formule Essentiel ou Premium, aux prix affichés au moment de la commande.</li>
        <li>Le paiement se fait en ligne par carte bancaire via notre prestataire de paiement [Stripe].</li>
      </ul>
      <h2>3. Durée</h2>
      <p>La page reste en ligne 12 mois après la date de l&apos;événement, puis elle est archivée.</p>
      <h2>4. Remboursement</h2>
      <p>
        Vous pouvez demander un remboursement dans les 7 jours suivant le paiement si la page n&apos;a pas encore été partagée ni
        consultée par des invités. Écrivez à contact@goldenflow.app.
      </p>
      <h2>5. Cadeaux des invités</h2>
      <p>
        Les cadeaux sont envoyés directement par les invités sur les comptes indiqués par l&apos;organisateur (Wave, Orange Money,
        PayPal, virement…). Golden Flow ne reçoit ni ne conserve cet argent et ne peut être tenu responsable de ces paiements.
      </p>
      <h2>6. Contenus</h2>
      <p>
        L&apos;organisateur est responsable des textes et photos qu&apos;il publie. Tout contenu illicite, trompeur ou utilisé pour une
        arnaque peut être suspendu sans remboursement.
      </p>
      <h2>7. Droit applicable</h2>
      <p>Les présentes conditions sont soumises au droit [français / du pays d&apos;immatriculation].</p>
    </LegalPage>
  );
}
