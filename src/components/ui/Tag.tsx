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
      ? "text-xs font-mono text-stone-500"
      : variant === "filter"
        ? "inline-flex items-center rounded-full border border-outline-subtle bg-surface-low px-3 py-1 font-sans text-xs font-medium text-stone-700 hover:border-accent/40 hover:bg-accent-container hover:text-accent"
        : "inline-flex items-center rounded-full border border-outline-subtle/80 bg-surface-low px-2.5 py-0.5 font-sans text-xs font-medium text-stone-700";

  return href ? (
    <SmartLink
      href={href}
      className={`${className} transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1`}
    >
      {children}
    </SmartLink>
  ) : (
    <span className={className}>{children}</span>
  );
}
