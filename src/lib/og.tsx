import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const ACCENT = "#ff2fa0";
const INK = "#0b0b0f";
const PAPER = "#f4f4f5";
const MUTED = "#a1a1aa";

/**
 * Carte OG generee a la volee pour les pages sans image de couverture.
 * Reprise du langage editorial du site : fond encre, kicker fuchsia,
 * headline en display.
 */
export function renderOgImage({
  kicker,
  title,
}: {
  kicker: string;
  title: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: INK,
          color: PAPER,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: ACCENT,
              display: "flex",
            }}
          />
          <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: 1 }}>
            #jesuisphysio
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            maxWidth: 980,
          }}
        >
          <span
            style={{
              fontSize: 22,
              textTransform: "uppercase",
              letterSpacing: 4,
              color: ACCENT,
              fontWeight: 700,
            }}
          >
            {kicker}
          </span>
          <span style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.15 }}>
            {title}
          </span>
        </div>

        <span style={{ fontSize: 20, color: MUTED }}>
          Tarification 2027, la branche romande débat.
        </span>
      </div>
    ),
    OG_SIZE,
  );
}
