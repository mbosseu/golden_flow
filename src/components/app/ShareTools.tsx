"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { IconCheck, IconCopy } from "@/components/icons";

export function useQrCode(url: string) {
  const [dataUrl, setDataUrl] = useState<string>("");
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(url, { margin: 1, width: 640, color: { dark: "#1c1b19", light: "#ffffff" } })
      .then((v) => alive && setDataUrl(v))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [url]);
  return dataUrl;
}

export function shareMessage(title: string, url: string) {
  return `Vous êtes invités ! 💌\n${title}\n\nToutes les informations (programme, lieu, tenue) et la confirmation de présence ici :\n${url}`;
}

export function CopyLink({ url }: { url: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-white p-2 pl-4 ring-1 ring-black/10">
      <span className="min-w-0 flex-1 truncate text-sm">{url}</span>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setDone(true);
            setTimeout(() => setDone(false), 2000);
          } catch {}
        }}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-white"
      >
        {done ? <IconCheck className="size-4" /> : <IconCopy />} {done ? "Copié" : "Copier"}
      </button>
    </div>
  );
}

export function WhatsAppShare({ title, url, big }: { title: string; url: string; big?: boolean }) {
  return (
    <a
      href={`https://wa.me/?text=${encodeURIComponent(shareMessage(title, url))}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex items-center justify-center gap-2 rounded-full bg-[#25D366] font-semibold text-white shadow-lg shadow-[#25D366]/30 ${
        big ? "py-4 text-base" : "py-3 text-sm"
      }`}
    >
      Partager sur WhatsApp
    </a>
  );
}

export function QrBlock({ url, fileName }: { url: string; fileName: string }) {
  const qr = useQrCode(url);
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-black/10">
      {qr ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qr} alt="QR code de la page" className="size-28 rounded-lg" />
      ) : (
        <div className="size-28 animate-pulse rounded-lg bg-black/5" />
      )}
      <div className="min-w-0">
        <p className="font-medium">QR code</p>
        <p className="mt-1 text-sm text-muted">À imprimer sur un carton, un panneau d&apos;accueil ou un menu.</p>
        {qr && (
          <a href={qr} download={`${fileName}-qr.png`} className="mt-2 inline-block text-sm font-semibold text-gold-dark underline underline-offset-4">
            Télécharger
          </a>
        )}
      </div>
    </div>
  );
}
