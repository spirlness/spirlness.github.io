import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";

export function ActionLink({
  href,
  icon,
  children,
  variant = "default",
  className = "",
}: {
  href: string;
  icon?: ReactNode;
  children: ReactNode;
  variant?: "default" | "primary";
  className?: string;
}) {
  const toneClass =
    variant === "primary"
      ? "border-brand/25 bg-brand-container text-on-brand-container hover:border-brand hover:bg-brand hover:text-white"
      : "border-outline-subtle bg-surface-card text-ink-secondary hover:border-outline-strong hover:bg-surface-low hover:text-ink";

  return (
    <SmartLink
      href={href}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${toneClass} ${className}`}
    >
      {icon && (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {icon}
        </span>
      )}
      {children}
    </SmartLink>
  );
}
