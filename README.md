# Golden Flow

Pages d'invitation en ligne : l'organisateur crée sa page en 10 minutes (programme, lieu, tenue, photos, cadeaux),
la prévisualise gratuitement, la publie, et suit les confirmations de présence de ses invités.

- Cahier des charges : document « Cahier des charges — Plateforme de pages d'invitation » (Claude Docs).
- Mise en ligne : voir [MISE-EN-LIGNE.md](MISE-EN-LIGNE.md).

## Démarrer

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000.

## État actuel

Mode **démonstration** : les données sont gardées dans le navigateur (`src/lib/store.ts`), le paiement et les e-mails
de connexion sont simulés. Le schéma Supabase est prêt dans `supabase/migrations/0001_init.sql`.

## Technique

Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript. Bientôt : Supabase, Stripe, Resend, Vercel.
