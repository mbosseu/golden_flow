"use client";

import dynamic from "next/dynamic";

const loading = () => (
  <div className="flex min-h-[100svh] items-center justify-center bg-cream">
    <p className="font-serif text-2xl text-gold-dark">Golden Flow</p>
  </div>
);

// Il faut un compte pour créer une page (ses brouillons sont enregistrés dans Supabase).
const Page = dynamic(
  async () => {
    const [{ Wizard }, { RequireSession }] = await Promise.all([
      import("@/components/wizard/Wizard"),
      import("@/components/app/RequireSession"),
    ]);
    return function CreateWithSession() {
      return (
        <RequireSession>
          <Wizard />
        </RequireSession>
      );
    };
  },
  { ssr: false, loading },
);

export default function CreatePage() {
  return <Page />;
}
