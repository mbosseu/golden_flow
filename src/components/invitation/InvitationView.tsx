import Link from "next/link";
import { accentStyle, formatDate, mapsUrl, type InvitationEvent } from "@/lib/event";
import { Countdown } from "./Countdown";
import { Reveal } from "./Reveal";
import { Gallery } from "./Gallery";
import { RsvpForm } from "./RsvpForm";
import { CopyButton } from "./CopyButton";
import { FloatingRsvp } from "./FloatingRsvp";
import { Ornament, SectionTitle } from "./Ornament";
import { THEMES, waxPattern, waxStrip } from "./templates";
import { IconChat, IconChevronDown, IconClock, IconGift, IconPin, IconRoute, IconShirt } from "@/components/icons";

const firstUpper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** La page d'invitation complète (modèles Éclat, Wax, Épuré), utilisée par la page publique et par l'aperçu. */
export function InvitationView({ ev, preview = false }: { ev: InvitationEvent; preview?: boolean }) {
  const longDate = firstUpper(
    formatDate(ev.mainDate, ev.timeZone, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  );
  const reception = ev.moments.find((m) => m.start === ev.mainDate) ?? ev.moments[0];
  const rsvpOn = ev.rsvpEnabled !== false && !!reception;

  const t = THEMES[ev.template] ?? THEMES.eclat;
  const light = t.cover === "cadre-clair";
  const strip = t.strip ? <div style={waxStrip} aria-hidden /> : null;

  const titleBlock = (
    <>
      <p className={`text-xs uppercase tracking-[0.35em] sm:text-sm ${t.coverKicker}`}>{ev.invitationLine}</p>
      <Ornament className="mt-5" />
      <h1 className="mt-5 font-serif text-6xl leading-none break-words sm:text-8xl">
        {ev.hosts.split("&").map((name, i, all) => (
          <span key={i} className="block">
            {name.trim()}
            {i < all.length - 1 && <span className="my-1 block text-4xl italic text-gold sm:text-5xl">&amp;</span>}
          </span>
        ))}
      </h1>
      <p className={`mt-6 font-serif text-xl italic sm:text-2xl ${light ? "text-ink/80" : "text-white/90"}`}>{longDate}</p>
      <p className={`mt-1 text-sm uppercase tracking-[0.25em] ${light ? "text-muted" : "text-white/75"}`}>{ev.city}</p>
      <div className="mt-8">
        <Countdown date={ev.mainDate} tone={t.countdown} />
      </div>
    </>
  );

  return (
    <main className={`flex-1 overflow-x-hidden ${t.page}`} style={accentStyle(ev.accent)}>
      {/* 1. Couverture */}
      <header
        className={`relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center ${t.coverText}`}
      >
        {t.cover === "photo-plein-ecran" && (
          <>
            {ev.coverPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ev.coverPhoto} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#7a5c25_0%,#2a2418_55%,#141310_100%)]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/35 to-black/70" />
            <div
              className="absolute inset-0 opacity-[0.07]"
              style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #f3e7c0 1px, transparent 0)", backgroundSize: "22px 22px" }}
              aria-hidden
            />
            <div className="relative z-10 flex flex-col items-center">{titleBlock}</div>
          </>
        )}

        {t.cover === "motif-wax" && (
          <>
            <div className="absolute inset-0" style={waxPattern} aria-hidden />
            <div className="relative z-10 flex w-full max-w-md flex-col items-center rounded-[2rem] bg-[#1c140c]/85 px-6 py-10 shadow-2xl ring-4 ring-gold/80 backdrop-blur-sm">
              {ev.coverPhoto && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ev.coverPhoto} alt="" className="mb-6 size-36 rounded-full object-cover ring-4 ring-[#f2c14e]" />
              )}
              {titleBlock}
            </div>
          </>
        )}

        {t.cover === "cadre-clair" && (
          <div className="relative z-10 flex w-full max-w-md flex-col items-center">
            {ev.coverPhoto && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ev.coverPhoto} alt="" className="mb-8 aspect-[4/5] w-56 rounded-t-full object-cover shadow-xl sm:w-64" />
            )}
            {titleBlock}
          </div>
        )}

        <a
          href="#accueil"
          className={`absolute bottom-6 z-10 flex flex-col items-center text-xs uppercase tracking-[0.2em] ${light ? "text-muted" : "text-white/80"}`}
        >
          Découvrir
          <IconChevronDown className="mt-1 size-6 animate-bounce" />
        </a>
      </header>
      {strip}

      {/* 2. Mot d'accueil */}
      {ev.welcome && (
        <Reveal id="accueil" className="mx-auto max-w-xl px-6 py-20 text-center">
          <p className={`text-2xl leading-relaxed text-ink/90 sm:text-[1.7rem] ${t.quote}`}>« {ev.welcome} »</p>
          <Ornament className="mt-8" />
          <p className="mt-4 font-serif text-lg text-gold-dark">{ev.hosts}</p>
        </Reveal>
      )}

      {/* 3. Programme */}
      {ev.moments.length > 0 && (
        <Reveal id={ev.welcome ? undefined : "accueil"} className={`${t.altSection} px-5 py-20`}>
          <div className="mx-auto max-w-xl">
            <SectionTitle kicker="Le programme" title={ev.moments.length > 1 ? "Notre journée" : "Le rendez-vous"} />
            <ol className="relative space-y-5 before:absolute before:bottom-6 before:left-[19px] before:top-6 before:w-px before:bg-gold/40">
              {ev.moments.map((m, i) => (
                <li key={`${m.name}-${i}`} className="relative pl-12">
                  <span className="absolute left-2.5 top-6 grid size-5 place-items-center rounded-full border-2 border-gold bg-cream">
                    <span className="size-1.5 rounded-full bg-gold" />
                  </span>
                  <article className={`rounded-2xl p-5 ${t.card}`}>
                    <h3 className="font-serif text-2xl">{m.name}</h3>
                    <p className="mt-2 flex items-center gap-2 text-muted">
                      <IconClock />
                      <span>
                        {firstUpper(formatDate(m.start, ev.timeZone, { weekday: "long", day: "numeric", month: "long" }))}
                      </span>
                      · {formatDate(m.start, ev.timeZone, { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    {m.place && (
                      <p className="mt-1.5 flex items-center gap-2 text-muted">
                        <IconPin />
                        {m.place}
                      </p>
                    )}
                    {m.dressCode && (
                      <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm ring-1 ring-black/10">
                        <IconShirt />
                        <span
                          className="size-3.5 rounded-full ring-1 ring-black/20"
                          style={{ background: m.dressCode.color }}
                          aria-hidden
                        />
                        {m.dressCode.label}
                      </p>
                    )}
                    {(m.address || m.place) && (
                      <a
                        href={mapsUrl(m.address || m.place)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-gold py-3 text-sm font-semibold text-gold-dark transition hover:bg-gold hover:text-white"
                      >
                        <IconRoute /> Itinéraire
                      </a>
                    )}
                  </article>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      )}

      {/* 4. Galerie */}
      <Reveal className="px-5 py-20">
        <div className="mx-auto max-w-3xl">
          <SectionTitle kicker="En images" title="Nos moments" />
          <Gallery photos={ev.photos} hosts={ev.hosts} />
        </div>
      </Reveal>

      {/* 5. Confirmation de présence */}
      {rsvpOn && reception && (
        <Reveal id="rsvp" className={`scroll-mt-4 px-5 py-20 ${t.rsvpSection}`}>
          <div className="mx-auto max-w-md">
            <SectionTitle kicker="Votre réponse" title="Serez-vous des nôtres ?" />
            <RsvpForm
              slug={ev.slug}
              eventId={ev.id}
              calendarTitle={`${ev.type} — ${ev.hosts}`}
              calendarStart={reception.start}
              calendarPlace={reception.address || reception.place}
            />
          </div>
        </Reveal>
      )}

      {/* 6. Cadeaux */}
      {ev.gifts.enabled && ev.gifts.methods.length > 0 && (
        <Reveal className="px-5 py-20">
          <div className="mx-auto max-w-md">
            <SectionTitle kicker="Liste de cadeaux" title="Nous gâter" />
            {ev.gifts.intro && <p className="-mt-2 mb-6 text-center text-muted">{ev.gifts.intro}</p>}
            <ul className="space-y-3">
              {ev.gifts.methods.map((g, i) => (
                <li key={`${g.label}-${i}`} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-dark">
                    <IconGift />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{g.label}</span>
                    <span className="block truncate text-sm text-muted">{g.value}</span>
                  </span>
                  {g.link ? (
                    <a
                      href={g.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded-full border border-gold/60 px-4 py-2 text-sm font-medium text-gold-dark"
                    >
                      Ouvrir
                    </a>
                  ) : (
                    <CopyButton value={g.value} />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      )}

      {/* 7. Contact */}
      {ev.whatsapp && (
        <Reveal className="px-5 pb-20 text-center">
          <a
            href={`https://wa.me/${ev.whatsapp}?text=${encodeURIComponent(`Bonjour, une question pour l'invitation de ${ev.hosts} :`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-4 font-semibold text-white shadow-lg shadow-[#25D366]/30"
          >
            <IconChat /> Écrire aux organisateurs sur WhatsApp
          </a>
        </Reveal>
      )}

      {strip}
      {/* 8. Pied de page */}
      <footer
        className={`border-t border-black/5 bg-ink px-6 py-10 text-center text-sm text-white/70 ${
          preview ? "pb-40" : "pb-28 sm:pb-10"
        }`}
      >
        <p className="font-serif text-lg text-gold">Golden Flow</p>
        <p className="mt-1">
          Invitation créée avec Golden Flow —{" "}
          <Link href="/" className="text-gold-soft underline underline-offset-4">
            créez la vôtre
          </Link>
        </p>
        <a href="mailto:contact@goldenflow.app?subject=Signalement" className="mt-4 inline-block text-xs text-white/50 underline">
          Signaler cette page
        </a>
      </footer>

      {rsvpOn && !preview && <FloatingRsvp slug={ev.slug} />}
    </main>
  );
}
