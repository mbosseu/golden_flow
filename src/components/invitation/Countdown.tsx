"use client";

import { useSyncExternalStore } from "react";

// Horloge partagée : se met à jour chaque seconde, rien côté serveur.
function subscribeClock(cb: () => void) {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
}
const clockSnapshot = () => Math.floor(Date.now() / 1000) * 1000;
const serverClock = () => null;

function parts(target: number, now: number) {
  const diff = Math.max(0, target - now);
  return {
    jours: Math.floor(diff / 86_400_000),
    heures: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    secondes: Math.floor(diff / 1000) % 60,
    done: diff === 0,
  };
}

export function Countdown({ date, tone = "sombre" }: { date: string; tone?: "sombre" | "clair" }) {
  const target = new Date(date).getTime();
  const now = useSyncExternalStore(subscribeClock, clockSnapshot, serverClock);

  // Rien côté serveur : évite un décalage d'affichage à l'hydratation.
  if (now === null) return <div className="h-[76px]" aria-hidden />;

  const p = parts(target, now);
  if (p.done) {
    return <p className="font-serif text-2xl italic text-gold-soft">C&apos;est aujourd&apos;hui !</p>;
  }

  const cells: [number, string][] = [
    [p.jours, "jours"],
    [p.heures, "heures"],
    [p.minutes, "min"],
    [p.secondes, "sec"],
  ];

  return (
    <div className="flex justify-center gap-3 sm:gap-5" role="timer" aria-label={`Dans ${p.jours} jours`}>
      {cells.map(([n, label]) => (
        <div
          key={label}
          className={`w-16 rounded-xl py-2 sm:w-20 ${
            tone === "sombre" ? "border border-white/25 bg-white/10 backdrop-blur-sm" : "border border-black/10 bg-white"
          }`}
        >
          <div className="font-serif text-2xl tabular-nums sm:text-3xl">{String(n).padStart(2, "0")}</div>
          <div className={`text-[11px] uppercase tracking-[0.18em] ${tone === "sombre" ? "text-white/75" : "text-muted"}`}>
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
