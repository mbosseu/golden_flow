import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-cream px-6 text-center">
      <p className="font-serif text-7xl text-gold">404</p>
      <h1 className="mt-4 font-serif text-3xl">Page introuvable</h1>
      <p className="mt-3 max-w-sm text-muted">Le lien est peut-être incomplet ou la page n&apos;existe plus.</p>
      <Link href="/" className="mt-8 rounded-full bg-gold px-7 py-4 font-semibold text-white">
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
