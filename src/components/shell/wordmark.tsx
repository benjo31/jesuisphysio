export function Wordmark({ size = "sm" }: { size?: "sm" | "lg" }) {
  const cls = size === "lg" ? "text-3xl sm:text-4xl" : "text-[17px]";
  return (
    <span className={`display ${cls} tracking-[-0.04em]`}>
      <span className="text-[var(--accent)]">#</span>
      <span>jesuisphysio</span>
    </span>
  );
}
