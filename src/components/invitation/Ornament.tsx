/** Séparateur doré : deux traits et un losange. */
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-gold ${className}`} aria-hidden>
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-current" />
      <svg viewBox="0 0 12 12" className="size-2.5">
        <path d="M6 0 12 6 6 12 0 6Z" fill="currentColor" />
      </svg>
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-current" />
    </div>
  );
}

export function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-8 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.25em] text-gold-dark">{kicker}</p>
      <h2 className="mt-2 font-serif text-3xl sm:text-4xl">{title}</h2>
      <Ornament className="mt-4" />
    </div>
  );
}
