import { SITE } from "@/lib/constants";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = SITE.name;

export default function Image() {
  return renderOgImage({ kicker: "Collectif indépendant", title: SITE.tagline });
}
