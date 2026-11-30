"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "@/lib/store";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Écran B : connexion sans mot de passe (lien magique). En démo, le lien s'ouvre directement. */
export function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState("");

  const suite = (() => {
    const s = new URLSearchParams(window.location.search).get("suite");
    return s && s.startsWith("/") && !s.startsWith("//") ? s : "/tableau-de-bord";
  })();

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError("Cette adresse e-mail ne semble pas valide.");
    // TODO (phase 2) : supabase.auth.signInWithOtp({ email }) envoie le vrai lien.
    setSentTo(email.trim());
  }

  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-cream px-5 py-12">
      <Link href="/" className="font-serif text-3xl text-gold-dark">
        Golden Flow
      </Link>
      <div className="mt-8 w-full max-w-sm rounded-3xl bg-white p-7 shadow-sm ring-1 ring-black/5">
        {!sentTo ? (
          <form onSubmit={send} noValidate>
            <h1 className="font-serif text-2xl">Connexion ou inscription</h1>
            <p className="mt-1 text-sm text-muted">Pas de mot de passe : nous vous envoyons un lien par e-mail.</p>
            <label className="mt-6 block text-sm font-medium">
              Votre adresse e-mail
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="vous@exemple.com"
                className="mt-1.5 w-full rounded-xl border border-black/10 px-4 py-3 text-base outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
              />
            </label>
            {error && (
              <p className="mt-2 text-sm text-danger" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="mt-5 w-full rounded-full bg-gold py-3.5 font-semibold text-white shadow-lg shadow-gold/30">
              Recevoir mon lien de connexion
            </button>
            <div className="my-5 flex items-center gap-3 text-xs text-muted">
              <span className="h-px flex-1 bg-black/10" /> ou <span className="h-px flex-1 bg-black/10" />
            </div>
            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-full border border-black/10 py-3.5 font-medium text-muted"
              title="Bientôt disponible"
            >
              Continuer avec Google (bientôt)
            </button>
          </form>
        ) : (
          <div className="text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-gold-soft text-2xl">✉️</div>
            <h1 className="mt-4 font-serif text-2xl">Vérifiez vos e-mails</h1>
            <p className="mt-2 text-sm text-muted">
              Ouvrez l&apos;e-mail que nous venons d&apos;envoyer à <strong className="text-ink">{sentTo}</strong> et cliquez sur le lien.
            </p>
            <div className="mt-6 rounded-xl bg-gold-soft/50 p-4 text-left text-xs text-ink/80">
              <strong>Mode démonstration</strong> : aucun e-mail n&apos;est envoyé. Cliquez ci-dessous pour simuler l&apos;ouverture du lien.
            </div>
            <button
              type="button"
              onClick={() => {
                signIn(sentTo);
                router.replace(suite);
              }}
              className="mt-4 w-full rounded-full bg-gold py-3.5 font-semibold text-white"
            >
              Ouvrir le lien (démo)
            </button>
            <button type="button" onClick={() => setSentTo(null)} className="mt-3 text-sm text-muted underline underline-offset-4">
              Changer d&apos;adresse
            </button>
          </div>
        )}
      </div>
      <p className="mt-6 max-w-sm text-center text-xs text-muted">
        En continuant, vous acceptez nos{" "}
        <Link href="/cgv" className="underline">
          conditions
        </Link>{" "}
        et notre{" "}
        <Link href="/confidentialite" className="underline">
          politique de confidentialité
        </Link>
        .
      </p>
    </main>
  );
}
