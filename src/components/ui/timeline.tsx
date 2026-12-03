import { HISTORY } from "@/lib/constants";

/**
 * Frise verticale « Notre histoire », rendue depuis HISTORY.
 * Le dernier point (« Aujourd'hui ») est mis en avant.
 */
export function Timeline() {
  return (
    <ol className="relative ml-3 border-l border-[var(--border)]">
      {HISTORY.map((item, i) => {
        const last = i === HISTORY.length - 1;
        return (
          <li key={`${item.year}-${i}`} className="relative pb-8 pl-8 last:pb-0">
            <span
              aria-hidden
              className={`absolute -left-[7px] top-1 size-3.5 rounded-full border-2 ${
                last
                  ? "border-[var(--accent)] bg-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--background)]"
              }`}
            />
            <p
              className={`data text-sm font-semibold ${
                last ? "text-[var(--accent)]" : "text-[var(--muted)]"
              }`}
            >
              {item.year}
            </p>
            <p className="mt-1 text-[15px] leading-relaxed">{item.text}</p>
          </li>
        );
      })}
    </ol>
  );
}
