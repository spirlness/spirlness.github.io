"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { SmartLink } from "@/components/ui/SmartLink";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { OPEN_SEARCH_EVENT } from "@/components/layout/CommandPalette";

interface NavbarProps {
  navTitle: string;
  navLinks: { href: string; label: string }[];
}

function isCurrentPath(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href.replace(/\/$/, "") || pathname.startsWith(href);
}

/** Keep configuration validation on the server; only navigation data hydrates. */
export default function Navbar(props: NavbarProps) {
  const pathname = usePathname();
  return <NavbarContent key={pathname} pathname={pathname} {...props} />;
}

function NavbarContent({ navTitle, navLinks, pathname }: NavbarProps & { pathname: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const updateScrolled = () => setScrolled(window.scrollY > 12);
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolled);
  }, []);

  function closeMenu(restoreFocus = false) {
    setMenuOpen(false);
    if (restoreFocus) menuButton.current?.focus();
  }

  function openSearch() {
    closeMenu();
    window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
  }

  return (
    <nav
      aria-label="Primary"
      className={`sticky top-0 z-40 border-b font-sans backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-200 ${
        scrolled
          ? "border-border bg-[var(--nav-bg)] shadow-[0_6px_24px_-16px_rgba(21,54,53,0.22)]"
          : "border-border/75 bg-[var(--nav-bg)]"
      }`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) closeMenu(true);
      }}
    >
      <div className="mx-auto flex min-h-[4.5rem] max-w-[1180px] flex-col px-5 sm:px-8 md:min-h-[5rem] md:flex-row md:items-center md:justify-between">
        <div className="flex min-h-[4.5rem] items-center justify-between md:min-h-0">
          <SmartLink
            href="/"
            onClick={() => closeMenu()}
            className="font-display text-[1.75rem] leading-none text-ink transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-bg rounded-sm"
          >
            <span className="capitalize">{navTitle.toLowerCase()}</span>
            <span className="text-accent">.</span>
          </SmartLink>

          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search site"
              className="flex size-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-muted hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
            <ThemeToggle />
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="primary-navigation-links"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMenuOpen((open) => !open)}
              className="-mr-1.5 flex size-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-muted hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div
          id="primary-navigation-links"
          className={`grid transition-[grid-template-rows,opacity] duration-200 md:flex md:items-center md:gap-7 ${
            menuOpen
              ? "grid-rows-[1fr] opacity-100 visible pointer-events-auto border-t border-border-subtle py-3"
              : "grid-rows-[0fr] opacity-0 invisible pointer-events-none overflow-hidden md:visible md:pointer-events-auto md:overflow-visible md:opacity-100"
          }`}
        >
          <div className="min-h-0 flex flex-col gap-1 md:flex-row md:items-center md:gap-7">
            {navLinks.map((link) => {
              const isActive = isCurrentPath(pathname, link.href);
              return (
                <SmartLink
                  key={link.href}
                  href={link.href}
                  aria-label={link.label}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => closeMenu()}
                  className={`group relative flex min-h-11 items-center rounded-md px-3 py-2 text-[0.9375rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:min-h-0 md:px-0 md:py-2.5 ${
                    isActive
                      ? "bg-surface-muted text-accent md:bg-transparent"
                      : "text-ink-secondary hover:bg-surface-muted/70 hover:text-ink md:hover:bg-transparent"
                  }`}
                >
                  <span className="capitalize">{link.label.toLowerCase()}</span>
                  <span
                    className={`absolute inset-x-3 bottom-1 h-[1.5px] bg-accent transition-transform duration-200 md:inset-x-0 md:bottom-0 ${
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                    aria-hidden="true"
                  />
                </SmartLink>
              );
            })}

            <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-border">
              <button
                type="button"
                onClick={openSearch}
                aria-label="Search site (⌘K)"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-surface px-3 text-xs text-ink-muted transition-colors hover:border-accent-border hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <Search className="size-3.5" aria-hidden="true" />
                <span>Search</span>
                <kbd className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                  ⌘K
                </kbd>
              </button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
