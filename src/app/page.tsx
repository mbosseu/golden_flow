import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { Ornament } from "@/components/invitation/Ornament";
import { PLANS } from "@/lib/plans";
import { ACCENTS, DEMO_EVENTS } from "@/lib/event";

const BENEFITS = [
  { icon: "📍", title: "Vos invités savent où aller", text: "Programme, heure, tenue et un bouton qui ouvre l'itinéraire. Fini les appels « c'est où ? »." },
  { icon: "✅", title: "Vous savez qui vient", text: "Chaque invité confirme en un clic. Vous suivez la liste et le nombre de personnes en direct." },
  { icon: "🎁", title: "Ceux qui sont loin participent", text: "Un bouton cadeau avec vos numéros Wave, Orange Money ou PayPal. L'argent arrive directement chez vous." },
];

const STEPS = [
  { n: "1", title: "Remplissez", text: "Noms, date, lieux, tenue et photos, depuis votre téléphone. 10 minutes suffisent." },
  { n: "2", title: "Prévisualisez", text: "Voyez votre page exactement comme vos invités la verront, gratuitement." },
  { n: "3", title: "Partagez", text: "Publiez et envoyez le lien sur WhatsApp. Les réponses arrivent toutes seules." },
];

const FAQ = [
  {
    q: "Mes invités doivent-ils créer un compte ?",
    a: "Non. Ils ouvrent le lien reçu sur WhatsApp, voient toutes les informations et confirment leur présence en un clic.",
  },
  { q: "Puis-je voir ma page avant de payer ?", a: "Oui. La création et l'aperçu sont gratuits. Vous payez uniquement pour publier la page et obtenir votre lien." },
  { q: "Puis-je modifier la page après l'avoir publiée ?", a: "Oui, autant de fois que vous voulez : un horaire, une photo, un lieu. Les changements sont en ligne aussitôt." },
  {
    q: "Golden Flow prend-il une commission sur les cadeaux ?",
    a: "Non. Les cadeaux sont envoyés directement sur vos comptes (Wave, Orange Money, PayPal…). Nous ne touchons pas cet argent.",
  },
  { q: "Combien de temps la page reste-t-elle en ligne ?", a: "12 mois après votre événement. Vos invités peuvent la revoir et retrouver les informations." },
  { q: "Ça marche pour quels événements ?", a: "Mariages, anniversaires, baptêmes, fiançailles, cérémonies religieuses, fêtes et événements d'entreprise." },
];

export default function Home() {
  return (
    <div className="flex min-h-full flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Accroche */}
        <section className="relative overflow-hidden px-5 pb-20 pt-12 sm:pt-20">
          <div
            className="pointer-events-none absolute -top-40 left-1/2 size-[700px] -translate-x-1/2 rounded-full bg-gold-soft/60 blur-3xl"
            aria-hidden
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="text-center lg:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-dark">Mariages · Anniversaires · Baptêmes</p>
              <h1 className="mt-4 font-serif text-5xl leading-[1.05] sm:text-7xl">
                Vos invitations <span className="italic text-gold-dark">en un lien</span>
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg text-ink/75 lg:mx-0">
                Lieu, programme, tenue, confirmations et cadeaux : une belle page pour votre événement, prête en 10 minutes et
                partagée sur WhatsApp.
              </p>
              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Link href="/creer" className="w-full rounded-full bg-gold px-8 py-4 text-center font-semibold text-white shadow-lg shadow-gold/30 sm:w-auto">
                  Créer ma page gratuitement
                </Link>
                <Link href="/e/awa-et-karim" className="w-full rounded-full border border-ink/15 bg-white px-8 py-4 text-center font-medium sm:w-auto">
                  Voir un exemple
                </Link>
              </div>
              <p className="mt-4 text-sm text-muted">Aperçu gratuit · vous payez seulement pour publier</p>
            </div>

            {/* Téléphone avec une vraie page d'exemple */}
            <div className="mx-auto">
              <div className="relative h-[620px] w-[300px] rounded-[3rem] bg-ink p-3 shadow-2xl shadow-black/30 ring-1 ring-black/20">
                <div className="absolute left-1/2 top-4 z-10 h-6 w-28 -translate-x-1/2 rounded-full bg-ink" aria-hidden />
                <iframe
                  src="/e/awa-et-karim"
                  title="Exemple d'invitation Golden Flow"
                  className="h-full w-full rounded-[2.4rem] bg-cream"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Avantages */}
        <section className="bg-white px-5 py-20">
          <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
            {BENEFITS.map((b) => (
              <div key={b.title} className="rounded-3xl bg-cream p-7">
                <p className="text-3xl" aria-hidden>
                  {b.icon}
                </p>
                <h2 className="mt-4 font-serif text-2xl">{b.title}</h2>
                <p className="mt-2 text-ink/70">{b.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Comment ça marche */}
        <section id="comment" className="scroll-mt-20 px-5 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-dark">Simple comme un message</p>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Comment ça marche</h2>
              <Ornament className="mt-5" />
            </div>
            <ol className="mt-12 grid gap-5 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-black/5">
                  <span className="grid size-12 place-items-center rounded-full bg-gold font-serif text-2xl text-white">{s.n}</span>
                  <h3 className="mt-5 font-serif text-2xl">{s.title}</h3>
                  <p className="mt-2 text-ink/70">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Exemples */}
        <section id="exemples" className="scroll-mt-20 bg-white px-5 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-dark">Pour toutes vos célébrations</p>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Des exemples à ouvrir</h2>
              <Ornament className="mt-5" />
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {DEMO_EVENTS.map((e) => {
                const a = ACCENTS[e.accent ?? "or"];
                return (
                  <Link
                    key={e.slug}
                    href={`/e/${e.slug}`}
                    className="group overflow-hidden rounded-3xl shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div
                      className="flex h-56 flex-col items-center justify-center bg-cover bg-center p-6 text-center text-white"
                      style={{
                        backgroundImage: e.coverPhoto
                          ? `linear-gradient(rgba(0,0,0,.45), rgba(0,0,0,.55)), url(${e.coverPhoto})`
                          : `radial-gradient(ellipse at top, ${a.main} 0%, #2a2418 65%, #141310 100%)`,
                      }}
                    >
                      <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: a.soft }}>
                        {e.type}
                      </p>
                      <p className="mt-3 font-serif text-3xl">{e.hosts}</p>
                      <p className="mt-2 text-sm text-white/75">{e.city}</p>
                    </div>
                    <div className="flex items-center justify-between bg-cream px-6 py-4">
                      <span className="font-medium">{e.type}</span>
                      <span className="text-sm font-semibold text-gold-dark transition group-hover:translate-x-1">Ouvrir →</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Tarifs */}
        <section id="tarifs" className="scroll-mt-20 px-5 py-20">
          <div className="mx-auto max-w-4xl">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-dark">Un seul paiement par événement</p>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Tarifs</h2>
              <p className="mt-3 text-muted">Création et aperçu gratuits. Moins cher que 50 cartons imprimés.</p>
              <Ornament className="mt-5" />
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {PLANS.map((p) => (
                <div key={p.key} className={`relative rounded-3xl bg-white p-8 ${p.best ? "shadow-xl ring-2 ring-gold" : "shadow-sm ring-1 ring-black/5"}`}>
                  {p.best && (
                    <span className="absolute -top-3.5 left-8 rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-white">Le plus choisi</span>
                  )}
                  <p className="font-serif text-3xl">{p.name}</p>
                  <p className="mt-3">
                    <span className="text-4xl font-semibold">{p.price}</span>
                    <span className="ml-2 text-muted">ou {p.fcfa}</span>
                  </p>
                  <ul className="mt-6 space-y-2.5">
                    {p.items.map((i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-gold-dark">✓</span> {i}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/creer"
                    className={`mt-8 block rounded-full py-4 text-center font-semibold ${p.best ? "bg-gold text-white shadow-lg shadow-gold/30" : "border border-ink/15"}`}
                  >
                    Commencer
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Questions fréquentes */}
        <section id="faq" className="scroll-mt-20 bg-white px-5 py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center font-serif text-4xl sm:text-5xl">Questions fréquentes</h2>
            <Ornament className="mt-5" />
            <div className="mt-10 divide-y divide-black/10 rounded-3xl bg-cream px-6">
              {FAQ.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                    {f.q}
                    <span className="text-2xl text-gold-dark transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-ink/70">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Appel final */}
        <section className="px-5 py-20 text-center">
          <h2 className="font-serif text-4xl sm:text-5xl">Prêt à inviter vos proches ?</h2>
          <p className="mt-3 text-muted">Votre page en 10 minutes. Gratuit jusqu&apos;à la publication.</p>
          <Link href="/creer" className="mt-8 inline-block rounded-full bg-gold px-10 py-4 font-semibold text-white shadow-lg shadow-gold/30">
            Créer ma page
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
