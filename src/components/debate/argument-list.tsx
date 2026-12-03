import { ThumbsUpIcon } from "@phosphor-icons/react/dist/ssr";
import { toggleUsefulAction } from "@/lib/actions/debates";
import { byline, formatRelative, professionLabel } from "@/lib/format";
import type { CommentWithAuthor } from "@/lib/types";

export function ArgumentList({
  comments,
  path,
}: {
  comments: CommentWithAuthor[];
  path: string;
}) {
  const oui = comments.filter((c) => c.choice === "oui");
  const non = comments.filter((c) => c.choice === "non");
  const neutres = comments.filter((c) => !c.choice);

  if (comments.length === 0) {
    return (
      <p className="rounded-card border border-dashed border-[var(--border)] px-5 py-10 text-center text-sm text-[var(--muted)]">
        Aucun argument publié pour l&apos;instant. Le premier donnera le ton du
        débat.
      </p>
    );
  }

  return (
    <div className="space-y-10">
      <div className="grid gap-8 md:grid-cols-2">
        <Column side="oui" title="Arguments pour" items={oui} path={path} />
        <Column side="non" title="Arguments contre" items={non} path={path} />
      </div>

      {neutres.length > 0 ? (
        <div>
          <h3 className="display-md border-b border-[var(--border)] pb-2 text-base">
            Autre
          </h3>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {neutres.map((c) => (
              <li key={c.id}>
                <ArgumentCard comment={c} path={path} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function Column({
  side,
  title,
  items,
  path,
}: {
  side: "oui" | "non";
  title: string;
  items: CommentWithAuthor[];
  path: string;
}) {
  return (
    <div>
      <h3
        className={`display-md border-b-2 pb-2 text-base ${
          side === "oui"
            ? "border-oui text-oui"
            : "border-non text-non"
        }`}
      >
        {title}
        <span className="data ml-2 text-[var(--muted)]">{items.length}</span>
      </h3>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--muted)]">
          Personne n&apos;a encore défendu cette position.
        </p>
      ) : (
        <ul className="mt-4 space-y-4">
          {items.map((c) => (
            <li key={c.id}>
              <ArgumentCard comment={c} path={path} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ArgumentCard({
  comment,
  path,
}: {
  comment: CommentWithAuthor;
  path: string;
}) {
  const author = byline(comment);
  const profession = professionLabel(author.profession);

  return (
    <article className="rounded-card border border-[var(--border)] p-4">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-sm font-semibold">{author.name}</span>
        {profession ? (
          <span className="kicker">{profession}</span>
        ) : null}
        <span className="ml-auto text-xs text-[var(--muted)]">
          {formatRelative(comment.published_at ?? comment.created_at)}
        </span>
      </div>

      <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed">
        {comment.body}
      </p>

      <form action={toggleUsefulAction} className="mt-3">
        <input type="hidden" name="commentId" value={comment.id} />
        <input type="hidden" name="path" value={path} />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97]"
        >
          <ThumbsUpIcon size={13} weight="bold" />
          Utile
          {comment.useful_count > 0 ? (
            <span className="data">{comment.useful_count}</span>
          ) : null}
        </button>
      </form>
    </article>
  );
}
