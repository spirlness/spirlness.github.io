import type { ReactNode } from "react";
import { SmartLink } from "./SmartLink";

export function ActionLink({
  href,
  icon,
  children,
  className = "",
}: {
  href: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <SmartLink
      href={href}
      className={`inline-flex items-center gap-1.5 font-sans text-sm font-medium text-accent hover:text-accent-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded ${className}`}
    >
      {icon && <span aria-hidden="true" className="inline-flex shrink-0 items-center">{icon}</span>}
      {children}
    </SmartLink>
  );
}
