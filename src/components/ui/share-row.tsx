"use client";

import { useState } from "react";
import {
  CheckIcon,
  FacebookLogoIcon,
  LinkSimpleIcon,
  LinkedinLogoIcon,
  ShareNetworkIcon,
  WhatsappLogoIcon,
  XLogoIcon,
} from "@phosphor-icons/react/dist/ssr";

type Props = {
  /** chemin absolu du site, ex. /debats/profession/mon-debat */
  path: string;
  title: string;
  label?: string;
};

const btn =
  "grid size-9 place-items-center rounded-full border border-[var(--border)] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.95]";

export function ShareRow({ path, title, label = "Partager" }: Props) {
  const [copied, setCopied] = useState(false);

  const url =
    typeof window !== "undefined"
      ? `${window.location.origin}${path}`
      : path;
  const enc = encodeURIComponent(url);
  const encTitle = encodeURIComponent(title);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function nativeShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // partage annule par l'utilisateur
      }
    } else {
      void copy();
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="kicker mr-1">{label}</span>

      <a
        href={`https://wa.me/?text=${encTitle}%20${enc}`}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="Partager sur WhatsApp"
        className={btn}
      >
        <WhatsappLogoIcon size={17} weight="fill" />
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${enc}`}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="Partager sur Facebook"
        className={btn}
      >
        <FacebookLogoIcon size={17} weight="fill" />
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc}`}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="Partager sur LinkedIn"
        className={btn}
      >
        <LinkedinLogoIcon size={17} weight="fill" />
      </a>
      <a
        href={`https://x.com/intent/tweet?text=${encTitle}&url=${enc}`}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="Partager sur X"
        className={btn}
      >
        <XLogoIcon size={16} weight="fill" />
      </a>

      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Lien copié" : "Copier le lien"}
        className={btn}
      >
        {copied ? (
          <CheckIcon size={17} weight="bold" />
        ) : (
          <LinkSimpleIcon size={17} weight="bold" />
        )}
      </button>

      <button
        type="button"
        onClick={nativeShare}
        aria-label="Autres options de partage"
        className={`${btn} sm:hidden`}
      >
        <ShareNetworkIcon size={17} weight="bold" />
      </button>
    </div>
  );
}
