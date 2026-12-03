import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Rendu Markdown minimal, volontairement limite a ce que les contributeurs
 * ecrivent reellement : titres, paragraphes, gras, italique, liens, images,
 * listes, citations, separateurs.
 *
 * Le rendu produit des elements React, jamais du HTML brut : aucune injection
 * possible depuis un texte soumis par un visiteur.
 */

/** N'autorise que des schemas de liens inoffensifs. */
function safeUrl(raw: string): string | null {
  const url = raw.trim();
  if (!url) return null;
  if (url.startsWith("/") || url.startsWith("#")) return url;
  if (/^https?:\/\//i.test(url) || /^mailto:/i.test(url)) return url;
  return null;
}

const INLINE =
  /(!?)\[([^\]]*)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;

function parseInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  INLINE.lastIndex = 0;
  while ((match = INLINE.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    last = match.index + match[0].length;
    const key = `${keyPrefix}-${i++}`;

    const [, bang, label, href, bold, italic, code] = match;

    if (href !== undefined) {
      const url = safeUrl(href);
      if (!url) {
        nodes.push(label);
      } else if (bang === "!") {
        nodes.push(
          <span key={key} className="my-6 block overflow-hidden rounded-image">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={label} loading="lazy" className="w-full" />
          </span>,
        );
      } else if (url.startsWith("/") || url.startsWith("#")) {
        nodes.push(
          <Link key={key} href={url}>
            {label}
          </Link>,
        );
      } else {
        nodes.push(
          <a key={key} href={url} target="_blank" rel="noopener noreferrer">
            {label}
          </a>,
        );
      }
    } else if (bold !== undefined) {
      nodes.push(<strong key={key}>{bold}</strong>);
    } else if (italic !== undefined) {
      nodes.push(<em key={key}>{italic}</em>);
    } else if (code !== undefined) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-[var(--surface-secondary)] px-1.5 py-0.5 font-mono text-[0.9em]"
        >
          {code}
        </code>,
      );
    }
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function isListItem(line: string): boolean {
  return /^\s*([-*]|\d+[.)])\s+/.test(line);
}

function stripMarker(line: string): string {
  return line.replace(/^\s*([-*]|\d+[.)])\s+/, "");
}

export function Markdown({ children }: { children: string }) {
  const lines = children.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let buffer: string[] = [];
  let mode: "p" | "ul" | "ol" | "quote" | null = null;
  let key = 0;

  function flush() {
    if (!buffer.length || !mode) {
      buffer = [];
      mode = null;
      return;
    }
    const k = `b${key++}`;

    if (mode === "p") {
      blocks.push(<p key={k}>{parseInline(buffer.join(" "), k)}</p>);
    } else if (mode === "quote") {
      blocks.push(
        <blockquote key={k}>{parseInline(buffer.join(" "), k)}</blockquote>,
      );
    } else {
      const items = buffer.map((item, idx) => (
        <li key={idx}>{parseInline(item, `${k}-${idx}`)}</li>
      ));
      blocks.push(
        mode === "ul" ? <ul key={k}>{items}</ul> : <ol key={k}>{items}</ol>,
      );
    }

    buffer = [];
    mode = null;
  }

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flush();
      continue;
    }

    // Image seule sur sa ligne : rendue en pleine largeur via next/image.
    const solo = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(trimmed);
    if (solo) {
      const url = safeUrl(solo[2]);
      if (url) {
        flush();
        blocks.push(
          <figure key={`b${key++}`} className="my-8">
            {/* Domaine libre cote contributeur : next/image ne peut pas
                whitelister l'hote, on reste sur une balise native. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={solo[1]}
              loading="lazy"
              className="w-full rounded-image"
            />
            {solo[1] ? <figcaption>{solo[1]}</figcaption> : null}
          </figure>,
        );
        continue;
      }
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flush();
      const level = Math.min(4, Math.max(2, heading[1].length + 1));
      const k = `b${key++}`;
      const content = parseInline(heading[2], k);
      blocks.push(
        level === 2 ? (
          <h2 key={k}>{content}</h2>
        ) : level === 3 ? (
          <h3 key={k}>{content}</h3>
        ) : (
          <h4 key={k}>{content}</h4>
        ),
      );
      continue;
    }

    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      flush();
      blocks.push(<hr key={`b${key++}`} />);
      continue;
    }

    if (trimmed.startsWith(">")) {
      if (mode !== "quote") flush();
      mode = "quote";
      buffer.push(trimmed.replace(/^>\s?/, ""));
      continue;
    }

    if (isListItem(trimmed)) {
      const ordered = /^\s*\d+[.)]\s+/.test(trimmed);
      const next = ordered ? "ol" : "ul";
      if (mode !== next) flush();
      mode = next;
      buffer.push(stripMarker(trimmed));
      continue;
    }

    if (mode !== "p") flush();
    mode = "p";
    buffer.push(trimmed);
  }

  flush();
  return <>{blocks}</>;
}
