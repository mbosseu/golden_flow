"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useSession, useStoreReady } from "@/lib/store";

/** Affiche son contenu seulement si l'organisateur est connecté et ses données chargées. */
export function RequireSession({ children }: { children: ReactNode }) {
  const session = useSession();
  const ready = useStoreReady();
  const router = useRouter();

  useEffect(() => {
    if (session === null) {
      const suite = window.location.pathname + window.location.search;
      router.replace(`/connexion?suite=${encodeURIComponent(suite)}`);
    }
  }, [session, router]);

  if (!session || !ready) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-cream">
        <p className="animate-pulse font-serif text-2xl text-gold-dark">Golden Flow</p>
      </div>
    );
  }
  return <>{children}</>;
}
