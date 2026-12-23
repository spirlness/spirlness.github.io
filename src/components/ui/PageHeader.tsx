export function PageHeader({
  title,
  description,
  eyebrow,
  variant = "index",
}: {
  title: string;
  description: string;
  eyebrow?: string;
  variant?: "index" | "tag" | "compact";
}) {
  const compact = variant === "compact";
  const titleClass =
    variant === "compact"
      ? "text-4xl sm:text-[2.75rem]"
      : variant === "tag"
        ? "text-4xl sm:text-5xl"
        : "text-4xl sm:text-5xl";
  const descriptionClass =
    variant === "compact"
      ? "text-lg text-ink-secondary max-w-2xl leading-relaxed"
      : variant === "tag"
        ? "text-lg text-ink-secondary leading-relaxed"
        : "text-lg sm:text-xl text-ink-secondary font-serif italic leading-relaxed";

  return (
    <header className={compact ? "mb-12" : "mb-14"}>
      {eyebrow && (
        <p className="mb-3 font-sans text-xs font-semibold tracking-widest text-accent uppercase">
          {eyebrow}
        </p>
      )}
      <h1
        className={`font-display font-normal tracking-[-0.02em] leading-[1.08] text-ink mb-4 ${titleClass}`}
      >
        {title}
      </h1>
      <p className={descriptionClass}>{description}</p>
    </header>
  );
}
