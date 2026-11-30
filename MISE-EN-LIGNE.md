# Golden Flow — mise en ligne pas à pas

L'application fonctionne aujourd'hui en **mode démonstration** : tout est gardé dans le navigateur, le paiement
et les e-mails sont simulés. Pour la mettre en ligne pour de vrai, il faut des comptes à ton nom.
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
| Stripe | stripe.com | Encaisser les paiements | Commission par vente |

> Stripe demande une entreprise ou un statut (ex. auto-entrepreneur) dans un pays où il est disponible.
> Tu peux commencer en **mode test** sans ces papiers : aucun vrai paiement, mais tout le parcours fonctionne.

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

- [ ] Remplacer `src/lib/store.ts` (données du navigateur) par Supabase : événements, réponses, session.
- [ ] Connexion par lien e-mail (Supabase Auth + Resend).
- [ ] Envoyer les photos dans Supabase Storage au lieu de les garder dans le navigateur.
- [ ] Lire les pages publiées côté serveur (aperçu WhatsApp avec la vraie photo de couverture).
- [ ] Paiement Stripe Checkout + webhook qui publie la page après paiement.
- [ ] Prix selon le pays du client (euro, FCFA).
- [ ] Tests du parcours complet en mode test Stripe.

## Étape 5 — Mettre en ligne (toi + Claude, ~15 min)

1. Je pousse le code sur ton GitHub (avec ton accord).
2. Dans Vercel : **Add New → Project** → choisis le dépôt `golden-flow` → ajoute les variables de `.env.local` → **Deploy**.
3. Domaine : dans Vercel **Settings → Domains**, ajoute ton nom de domaine OVH. Vercel affiche 1 ou 2 réglages DNS ;
   tu les recopies dans l'espace client OVH (**Domaines → Zone DNS**). Compte jusqu'à 24 h pour que ce soit actif.
4. Dans Stripe : **Développeurs → Webhooks** → ajoute `https://ton-domaine/api/stripe/webhook` → copie le secret dans Vercel.

## Étape 6 — Avant d'ouvrir au public (toi)

- [ ] Compléter les passages entre [crochets] des pages légales (`/mentions-legales`, `/cgv`, `/confidentialite`).
- [ ] Faire 3 pages pilotes avec des proches (cahier des charges §8).
- [ ] Passer Stripe en mode réel quand le statut est créé.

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
