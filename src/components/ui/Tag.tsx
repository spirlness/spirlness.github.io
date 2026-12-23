import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";

export function Tag({
  children,
  href,
  variant = "project",
}: {
  children: ReactNode;
  href?: string;
  variant?: "project" | "filter" | "muted";
}) {
  const className =
    variant === "muted"
      ? "text-xs font-mono text-ink-muted"
      : variant === "filter"
        ? "text-xs font-mono px-2.5 py-0.5 rounded-full bg-surface-muted text-ink-secondary border border-transparent hover:border-accent-border hover:bg-accent-soft"
        : "text-xs font-sans font-medium text-accent bg-accent-soft px-2.5 py-1 rounded-full";

  return href ? (
    <SmartLink
      href={href}
      className={`${className} hover:text-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-bg`}
    >
      {children}
    </SmartLink>
  ) : (
    <span className={className}>{children}</span>
  );
}
