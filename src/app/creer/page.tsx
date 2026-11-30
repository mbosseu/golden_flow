"use client";

import dynamic from "next/dynamic";

// L'assistant lit le brouillon enregistré dans le navigateur : il n'est donc rendu que côté navigateur.
const Wizard = dynamic(() => import("@/components/wizard/Wizard").then((m) => m.Wizard), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[100svh] items-center justify-center bg-cream">
      <p className="font-serif text-2xl text-gold-dark">Golden Flow</p>
    </div>
  ),
});

export default function CreatePage() {
  return <Wizard />;
}
