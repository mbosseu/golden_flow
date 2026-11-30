"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { signIn, useSession } from "@/lib/store";
import { supabaseReady } from "@/lib/supabase";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Écran B : connexion sans mot de passe (lien magique envoyé par e-mail). */
export function Login() {
  const router = useRouter();
  const session = useSession();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const [suite] = useState(() => {
    const s = new URLSearchParams(window.location.search).get("suite");
    return s && s.startsWith("/") && !s.startsWith("//") ? s : "/tableau-de-bord";
  });

  // Retour depuis le lien de l'e-mail : la session apparaît, on continue.
  useEffect(() => {
    if (session) router.replace(suite);
  }, [session, suite, router]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError("Cette adresse e-mail ne semble pas valide.");
    setSending(true);
    const err = await signIn(email, suite);
    setSending(false);
    if (err) {
      setError(
        /rate|limit|seconds/i.test(err)
          ? "Trop de demandes d'affilée. Patientez une minute puis réessayez."
          : "L'envoi a échoué. Vérifiez l'adresse et réessayez.",
      );
      return;
    }
    setSentTo(email.trim());
  }

  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-cream px-5 py-12">
      <Link href="/" className="font-serif text-3xl text-gold-dark">
        Golden Flow
      </Link>
      <div className="mt-8 w-full max-w-sm rounded-3xl bg-white p-7 shadow-sm ring-1 ring-black/5">
        {!supabaseReady ? (
          <p className="text-center text-sm text-danger">La connexion n&apos;est pas encore configurée sur ce site.</p>
        ) : !sentTo ? (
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
            <button
              type="submit"
              disabled={sending}
              className="mt-5 w-full rounded-full bg-gold py-3.5 font-semibold text-white shadow-lg shadow-gold/30 disabled:opacity-60"
            >
              {sending ? "Envoi…" : "Recevoir mon lien de connexion"}
            </button>
          </form>
        ) : (
          <div className="text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-gold-soft text-2xl">✉️</div>
            <h1 className="mt-4 font-serif text-2xl">Vérifiez vos e-mails</h1>
            <p className="mt-2 text-sm text-muted">
              Nous avons envoyé un lien à <strong className="text-ink">{sentTo}</strong>. Ouvrez-le sur cet appareil, dans ce
              navigateur, pour vous connecter.
            </p>
            <p className="mt-3 text-xs text-muted">Rien reçu ? Regardez dans les courriers indésirables.</p>
            <button type="button" onClick={() => setSentTo(null)} className="mt-5 text-sm text-muted underline underline-offset-4">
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
