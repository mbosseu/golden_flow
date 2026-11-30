import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="font-serif text-2xl text-gold-dark">
          Golden Flow
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-ink/80 md:flex">
          <a href="#comment" className="hover:text-ink">
            Comment ça marche
          </a>
          <a href="#exemples" className="hover:text-ink">
            Exemples
          </a>
          <a href="#tarifs" className="hover:text-ink">
            Tarifs
          </a>
          <a href="#faq" className="hover:text-ink">
            Questions
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/tableau-de-bord" className="hidden rounded-full px-4 py-2 text-sm font-medium sm:inline-block">
            Se connecter
          </Link>
          <Link href="/creer" className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-gold/30">
            Créer ma page
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink px-5 py-12 text-sm text-white/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:justify-between">
        <div>
          <p className="font-serif text-2xl text-gold">Golden Flow</p>
          <p className="mt-1">Vos invitations en un lien</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/mentions-legales" className="hover:text-white">
            Mentions légales
          </Link>
          <Link href="/cgv" className="hover:text-white">
            Conditions de vente
          </Link>
          <Link href="/confidentialite" className="hover:text-white">
            Confidentialité
          </Link>
          <a href="mailto:contact@goldenflow.app" className="hover:text-white">
            Contact
          </a>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-6xl text-xs text-white/40">© 2026 Golden Flow</p>
    </footer>
  );
}
