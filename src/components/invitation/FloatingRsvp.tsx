"use client";

import { useEffect, useState } from "react";
import { useSavedRsvp } from "./rsvp-store";

/** Bouton « Je confirme ma présence » qui reste en bas tant que l'invité n'a pas répondu. */
export function FloatingRsvp({ slug }: { slug: string }) {
  const saved = useSavedRsvp(slug);
  const answered = saved !== null; // undefined (serveur) ou réponse présente → caché
  const [rsvpVisible, setRsvpVisible] = useState(false);
  const [pastCover, setPastCover] = useState(false);

  useEffect(() => {
    const target = document.getElementById("rsvp");
    const io = target
      ? new IntersectionObserver(([e]) => setRsvpVisible(e.isIntersecting), { threshold: 0.05 })
      : null;
    if (target && io) io.observe(target);

    const onScroll = () => setPastCover(window.scrollY > window.innerHeight * 0.6);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
    };
  }, []);

  const show = !answered && !rsvpVisible && pastCover;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 p-4 transition duration-300 sm:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
      }`}
    >
      <a
        href="#rsvp"
        className="block rounded-full bg-gold py-4 text-center text-base font-semibold text-white shadow-xl shadow-black/20"
      >
        Je confirme ma présence
      </a>
    </div>
  );
}
