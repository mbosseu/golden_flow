import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "Golden Flow — Vos invitations en un lien";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    kicker: "Mariages · Anniversaires · Baptêmes",
    title: "Vos invitations en un lien",
    detail: "Lieu, programme, tenue, confirmations et cadeaux",
  });
}
