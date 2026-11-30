import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Mentions légales — Golden Flow" };

export default function MentionsLegales() {
  return (
    <LegalPage title="Mentions légales" updated="30 novembre 2026">
      <h2>Éditeur du site</h2>
      <p>
        Golden Flow est édité par [nom et prénom ou raison sociale], [statut juridique, ex. entrepreneur individuel], immatriculé
        sous le numéro [SIRET / RCCM], dont le siège est situé [adresse complète].
      </p>
      <p>Directeur de la publication : [nom]. Contact : contact@goldenflow.app.</p>
      <h2>Hébergement</h2>
      <p>
        Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Les données sont stockées par
        Supabase (base de données et fichiers).
      </p>
      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, modèles de pages et éléments graphiques de Golden Flow sont protégés. Les photos et textes ajoutés par les
        organisateurs restent leur propriété ; ils nous autorisent à les afficher sur leur page d&apos;invitation.
      </p>
      <h2>Signaler un contenu</h2>
      <p>
        Chaque page d&apos;invitation comporte un lien « Signaler cette page ». Vous pouvez aussi écrire à contact@goldenflow.app.
      </p>
    </LegalPage>
  );
}
