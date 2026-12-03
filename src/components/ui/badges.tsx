import {
  CONTENT_TYPE_LABEL,
  RESOURCE_KIND_LABEL,
  STATUS_LABEL,
  domainOfSpace,
  type ContentStatus,
  type ContentType,
  type DebateSpace,
  type ResourceKind,
} from "@/lib/constants";
import type { Topic } from "@/lib/types";

const base =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold";

export function SpaceBadge({
  space,
  className = "",
}: {
  space: DebateSpace;
  className?: string;
}) {
  return (
    <span
      className={`${base} border border-[var(--border)] text-[var(--foreground)] ${className}`}
    >
      {domainOfSpace(space).short}
    </span>
  );
}

export function StatusBadge({ status }: { status: ContentStatus }) {
  const tone =
    status === "approved"
      ? "bg-[color-mix(in_oklab,var(--success)_14%,transparent)] text-[var(--success)]"
      : status === "rejected"
        ? "bg-[color-mix(in_oklab,var(--danger)_14%,transparent)] text-[var(--danger)]"
        : "bg-[color-mix(in_oklab,var(--warning)_16%,transparent)] text-[var(--warning)]";
  return <span className={`${base} ${tone}`}>{STATUS_LABEL[status]}</span>;
}

export function KindBadge({ kind }: { kind: ResourceKind }) {
  return (
    <span className={`${base} bg-[var(--surface-tertiary)] text-[var(--muted)]`}>
      {RESOURCE_KIND_LABEL[kind]}
    </span>
  );
}

export function ContentTypeBadge({ type }: { type: ContentType }) {
  return (
    <span
      className={`${base} bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] text-[var(--accent)]`}
    >
      {CONTENT_TYPE_LABEL[type]}
    </span>
  );
}

/** Petites puces de thème (jusqu'à `max` affichées). */
export function ThemeChips({
  topics,
  max = 2,
  className = "",
}: {
  topics: Topic[];
  max?: number;
  className?: string;
}) {
  if (topics.length === 0) return null;
  const shown = topics.slice(0, max);
  const extra = topics.length - shown.length;
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {shown.map((topic) => (
        <span
          key={topic.id}
          className={`${base} border border-[var(--border)] text-[var(--muted)]`}
        >
          {topic.name}
        </span>
      ))}
      {extra > 0 ? (
        <span className="text-[11px] font-semibold text-[var(--muted)]">
          +{extra}
        </span>
      ) : null}
    </div>
  );
}

export function Pill({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`${base} border border-[var(--border)] text-[var(--muted)] ${className}`}
    >
      {children}
    </span>
  );
}
