# Golden Flow — mise en ligne pas à pas

État au 30 novembre 2026 : le site est en ligne (https://golden-flow-liard.vercel.app), branché sur Supabase
(comptes par lien e-mail, pages, photos, réponses des invités). Le paiement SasPay est codé mais attend tes clés :
tant qu'elles manquent, la publication reste gratuite (mode démonstration). Pour la mettre en ligne pour de vrai, il faut des comptes à ton nom.
Ce guide sépare **ce que toi seul peux faire** (comptes, clés, paiements, papiers) de **ce que Claude fera**.

Durée estimée : 1 à 2 séances de travail ensemble.

---

## Étape 1 — Créer les comptes (toi, ~20 min)

Utilise la même adresse e-mail partout.

| Service | Adresse | À quoi il sert | Coût au départ |
| --- | --- | --- | --- |
| GitHub | github.com | Ranger le code | Gratuit |
| Vercel | vercel.com → « Continue with GitHub » | Héberger le site | Gratuit |
| Supabase | supabase.com → « Continue with GitHub » | Base de données, comptes, photos | Gratuit |
| Resend | resend.com | Envoyer les e-mails de connexion | Gratuit (3 000/mois) |
| SasPay | app.saspay.me | Encaisser (Wave, Orange Money, MTN, carte) | Commission par vente |

> SasPay demande un compte vérifié (KYC). Commence avec une clé de **test** `sk_test_…` : aucun vrai paiement.

## Étape 2 — Créer la base de données (toi, ~5 min)

1. Dans Supabase : **New project** → nom `golden-flow` → région **Europe (Paris ou Francfort)** → choisis un mot de passe et garde-le.
2. Menu **SQL Editor** → **New query** → colle tout le fichier `supabase/migrations/0001_init.sql` → **Run**.
3. Menu **Authentication → URL Configuration** : mets l'adresse du site (on la complétera à l'étape 5).
4. Menu **Project Settings → API** : garde sous la main `Project URL`, la clé `anon public` et la clé `service_role`.

## Étape 3 — Me donner les clés (toi → Claude)

Crée le fichier `golden-flow/.env.local` en copiant `.env.example`, et remplis les valeurs.
**Ne colle jamais ces clés dans un message ou un site** : mets-les seulement dans ce fichier et dans Vercel.

## Étape 4 — Brancher les services (Claude)

Ce que je ferai quand les clés seront dans `.env.local` :

- [x] Données dans Supabase : événements, réponses, session (`src/lib/store.ts`).
- [x] Connexion par lien e-mail (Supabase Auth). Resend pour des e-mails illimités : à brancher.
- [x] Photos dans Supabase Storage.
- [x] Pages publiées lues côté serveur.
- [x] Paiement SasPay (checkout hébergé) + webhook signé + vérification `SUCCESS` avant publication.
- [ ] Prix selon le pays du client (aujourd'hui : FCFA uniquement).
- [ ] Tests du parcours complet en mode test Stripe.

## Étape 5 — Mettre en ligne (toi + Claude, ~15 min)

1. Je pousse le code sur ton GitHub (avec ton accord).
2. Dans Vercel : **Add New → Project** → choisis le dépôt `golden-flow` → ajoute les variables de `.env.local` → **Deploy**.
3. Domaine : dans Vercel **Settings → Domains**, ajoute ton nom de domaine OVH. Vercel affiche 1 ou 2 réglages DNS ;
   tu les recopies dans l'espace client OVH (**Domaines → Zone DNS**). Compte jusqu'à 24 h pour que ce soit actif.
4. Paiement SasPay (voir ci-dessous).

## Étape 6 — Avant d'ouvrir au public (toi)

- [ ] Compléter les passages entre [crochets] des pages légales (`/mentions-legales`, `/cgv`, `/confidentialite`).
- [ ] Faire 3 pages pilotes avec des proches (cahier des charges §8).
- [ ] Passer SasPay en clé `sk_live_…` seulement après des paiements de test réussis, avec un petit montant d'abord.
- [ ] Supprimer la publication gratuite de démo dans Supabase (SQL Editor) :
      `drop function public.publish_event_demo(uuid, text, text);`

---

## Activer le paiement SasPay (toi, ~15 min)

1. **Supabase** : recopie la clé secrète complète (`sb_secret_…`, bouton copier dans ton navigateur habituel
   connecté au compte mbosseumanuelenzo@gmail.com) dans `.env.local` → `SUPABASE_SERVICE_ROLE_KEY`.
2. **SasPay** (app.saspay.me → Développeur) : crée une clé **`sk_test_…`** → `.env.local` → `SASPAY_API_KEY`.
3. **Webhook SasPay** : crée un webhook vers `https://golden-flow-liard.vercel.app/api/saspay/webhook`, événements
   `transaction.success` et `transaction.failed` ; copie le `signing_secret` (affiché une seule fois) → `SASPAY_WEBHOOK_SECRET`.
4. **Vercel** → Settings → Environment Variables, ajoute en type **Secret** : `SUPABASE_SERVICE_ROLE_KEY`,
   `SASPAY_API_KEY`, `SASPAY_WEBHOOK_SECRET` ; en type Config : `APP_URL` = `https://golden-flow-liard.vercel.app`.
   Puis **Redeploy**.
5. Préviens Claude : il fera un paiement de test complet et l'envoi de `webhook.test`.

> La clé `sk_live_…` collée dans le chat le 30/11/2026 doit être **révoquée** dans SasPay.

Fonctionnement : « Payer et publier » → page de paiement SasPay → retour sur `/paiement/retour` → le serveur vérifie
la session puis la transaction (`GET /payments/{id}/verify/` = `SUCCESS`) → la page est publiée une seule fois.
Le webhook déclenche la même vérification si le client ferme l'onglet avant le retour.

**Non vérifié à ce jour** (faute de clé de test) : appel réel à SasPay, signature d'un vrai webhook.

---

## Lancer l'application sur ton PC

```powershell
cd C:\Users\PC\Desktop\cour_b3\golden-flow
npm run dev
```

Puis ouvrir http://localhost:3000.

## Où se trouve quoi

| Dossier / fichier | Contenu |
| --- | --- |
| `src/app/` | Les pages : accueil, `/creer`, `/tableau-de-bord`, `/e/[adresse]`, pages légales |
| `src/components/invitation/` | La page d'invitation et ses 3 modèles (`templates.ts`) |
| `src/components/wizard/` | L'assistant de création et l'aperçu |
| `src/components/app/` | Connexion, tableau de bord, espace événement |
| `src/lib/store.ts` | **Accès aux données** (navigateur aujourd'hui, Supabase demain) |
| `src/lib/plans.ts` | Les formules et leurs prix |
| `supabase/migrations/` | Le schéma de la base de données |
| `design/blender/` | Le script Blender des images de démonstration |
