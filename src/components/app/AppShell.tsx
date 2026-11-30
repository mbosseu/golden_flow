"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { signOut, useSession } from "@/lib/store";

/** Cadre des écrans organisateur : barre du haut + redirection vers la connexion si besoin. */
export function AppShell({ children }: { children: ReactNode }) {
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session === null) {
      const suite = window.location.pathname + window.location.search;
      router.replace(`/connexion?suite=${encodeURIComponent(suite)}`);
    }
  }, [session, router]);

  if (!session) return <div className="min-h-[100svh] bg-cream" />;

  return (
    <div className="flex min-h-[100svh] flex-col bg-cream">
      <header className="sticky top-0 z-30 border-b border-black/5 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-3">
          <Link href="/tableau-de-bord" className="font-serif text-xl text-gold-dark">
            Golden Flow
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden max-w-[16rem] truncate text-muted sm:inline">{session.email}</span>
            <button
              type="button"
              onClick={() => {
                signOut();
                router.push("/");
              }}
              className="rounded-full border border-black/10 bg-white px-3 py-1.5 font-medium"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-3xl flex-1 px-5 pb-16 pt-8">{children}</div>
    </div>
  );
}
