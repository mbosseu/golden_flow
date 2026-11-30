"use client";

import { useState } from "react";

const placeholders = [
  "from-[#3b2f1e] via-[#7a5c25] to-[#c9a227]",
  "from-[#1c1b19] via-[#4a3b22] to-[#a8851a]",
  "from-[#6b4e1f] via-[#c9a227] to-[#f3e7c0]",
  "from-[#2a2418] via-[#5e4a26] to-[#d8b85a]",
];

/** Carrousel de photos qu'on fait glisser du doigt ; agrandissement au toucher. */
export function Gallery({ photos, hosts }: { photos: string[]; hosts: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const demo = photos.length === 0;
  const items = demo ? placeholders : photos;

  return (
    <>
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        {items.map((item, i) => (
          <button
            key={i}
            type="button"
            onClick={() => !demo && setOpen(i)}
            className="relative aspect-[3/4] w-[72%] shrink-0 snap-center overflow-hidden rounded-2xl shadow-md sm:w-[46%]"
            aria-label={demo ? `Emplacement photo ${i + 1}` : `Agrandir la photo ${i + 1}`}
          >
            {demo ? (
              <div className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${item}`}>
                <span className="font-serif text-4xl italic text-white/90">{hosts}</span>
                <span className="mt-2 text-xs uppercase tracking-[0.2em] text-white/70">Vos photos ici</span>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item} alt={`Photo ${i + 1} de ${hosts}`} className="h-full w-full object-cover" loading="lazy" />
            )}
          </button>
        ))}
      </div>

      {open !== null && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-4"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[open]} alt="" className="max-h-full max-w-full rounded-lg" />
          <button className="absolute right-4 top-4 text-3xl text-white" aria-label="Fermer">
            ×
          </button>
        </div>
      )}
    </>
  );
}
