import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Politique de confidentialité — Golden Flow" };

export default function Confidentialite() {
  return (
    <LegalPage title="Politique de confidentialité" updated="30 novembre 2026">
      <p>Nous collectons le minimum de données nécessaires au service, et nous ne les vendons jamais.</p>
      <h2>Données des organisateurs</h2>
      <ul>
        <li>Adresse e-mail (connexion), contenu de la page (textes, photos, lieux, moyens de cadeau, numéro WhatsApp).</li>
        <li>Informations de paiement : traitées directement par notre prestataire de paiement, nous ne voyons pas votre carte.</li>
      </ul>
      <h2>Données des invités</h2>
      <ul>
        <li>Nom, téléphone (facultatif), présence, nombre de personnes et message, saisis dans le formulaire de confirmation.</li>
        <li>Ces données sont visibles uniquement par l&apos;organisateur de l&apos;événement.</li>
      </ul>
      <h2>Durée de conservation</h2>
      <p>
        Les réponses des invités sont supprimées automatiquement 12 mois après l&apos;événement. Le compte organisateur est conservé
        tant qu&apos;il est utilisé, puis supprimé après 3 ans d&apos;inactivité.
      </p>
      <h2>Vos droits</h2>
      <p>
        Vous pouvez demander l&apos;accès, la correction, l&apos;export ou la suppression de vos données en écrivant à
        contact@goldenflow.app. Vous pouvez aussi saisir l&apos;autorité de protection des données de votre pays [CNIL en France].
      </p>
      <h2>Sous-traitants</h2>
      <ul>
        <li>Vercel (hébergement du site)</li>
        <li>Supabase (base de données et photos)</li>
        <li>Stripe (paiement)</li>
        <li>Resend (envoi des e-mails de connexion)</li>
      </ul>
      <h2>Cookies</h2>
      <p>Golden Flow n&apos;utilise que les cookies nécessaires à la connexion. Aucun cookie publicitaire.</p>
      <h2>Référencement</h2>
      <p>Les pages d&apos;invitation ne sont pas indexées par les moteurs de recherche.</p>
    </LegalPage>
  );
}
