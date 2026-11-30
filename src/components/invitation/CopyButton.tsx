"use client";

import { useState } from "react";
import { IconCheck, IconCopy } from "@/components/icons";

export function CopyButton({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          /* presse-papiers refusé : le numéro reste affiché */
        }
      }}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold/60 px-4 py-2 text-sm font-medium text-gold-dark transition hover:bg-gold-soft/40"
    >
      {done ? <IconCheck className="size-4" /> : <IconCopy />}
      {done ? "Copié" : "Copier"}
    </button>
  );
}
