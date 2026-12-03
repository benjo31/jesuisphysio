import Link from "next/link";

export type RelatedItem = {
  key: string;
  meta: string;
  label: string;
  href: string;
  external?: boolean;
};

/** Colonne de contenus apparentes, affichee en bas des pages detaillees. */
export function RelatedColumn({
  title,
  items,
}: {
  title: string;
  items: RelatedItem[];
}) {
  return (
    <section>
      <h3 className="kicker border-b border-[var(--border)] pb-2">{title}</h3>
      <ul className="mt-4 space-y-5">
        {items.map((item) => (
          <li key={item.key}>
            <p className="kicker">{item.meta}</p>
            <p className="display-md mt-1.5 text-base leading-snug">
              {item.external ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  href={item.href}
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  {item.label}
                </Link>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
