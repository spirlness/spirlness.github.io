import React from "react";

interface SideNoteProps {
  children: React.ReactNode;
  label?: string;
}

/**
 * Distill 式侧边注（1400px 断点保持与 TableOfContents 一致，避免滚动条导致横向溢出）。
 */
export const SideNote: React.FC<SideNoteProps> = ({ children, label = "Note" }) => {
  return (
    <div className="relative">
      {/* Narrow view (incl. most laptops): collapsible inline note */}
      <details className="min-[1400px]:hidden my-5 border-l-4 border-accent-border bg-accent-container/60 p-4 rounded-r-xl group/note">
        <summary
          className="flex cursor-pointer list-none items-center justify-between w-full font-sans text-sm font-medium text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface rounded-sm [&::-webkit-details-marker]:hidden"
        >
          <span>{label}</span>
          <span aria-hidden className="text-lg leading-none">
            <span className="group-open/note:hidden">+</span>
            <span className="hidden group-open/note:inline">−</span>
          </span>
        </summary>
        <div className="mt-2.5 text-sm text-ink-secondary leading-relaxed [&_p]:text-sm [&_p]:leading-relaxed [&_p]:mb-3 [&_p:last-child]:mb-0">
          {children}
        </div>
      </details>

      {/* Wide view: true margin note */}
      <aside
        aria-label={label}
        className="hidden min-[1400px]:block absolute left-[calc(100%+2.5rem)] top-0 w-[240px] text-sm text-ink-muted italic border-l-2 border-accent-border pl-4 leading-relaxed [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-ink-muted [&_p]:mb-2"
      >
        {children}
      </aside>
    </div>
  );
};

export default SideNote;
