"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Check, Copy, X } from "lucide-react";
import { useClipboard } from "@/hooks/useClipboard";

interface BibTeXDialogProps {
  bibtex: string;
  onClose: () => void;
  restoreFocus: () => void;
}

export default function BibTeXDialog({ bibtex, onClose, restoreFocus }: BibTeXDialogProps) {
  const { status, copy } = useClipboard();
  const copied = status === "copied";

  return (
    <Dialog.Root open onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-overlay-enter fixed inset-0 z-50 bg-[var(--overlay-scrim)] backdrop-blur-[2px]" />
        <Dialog.Content
          aria-modal="true"
          onCloseAutoFocus={(event) => { event.preventDefault(); restoreFocus(); }}
          className="animate-dialog-enter fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 bg-surface-card rounded-2xl border border-outline-subtle p-6 shadow-[0_28px_70px_-24px_rgba(12,18,17,0.5)] grid grid-rows-[auto_minmax(0,1fr)_auto] max-h-[calc(100dvh-2rem)] font-sans"
        >
          <Dialog.Description className="sr-only">
            Copy the BibTeX citation for this publication.
          </Dialog.Description>
          <div className="flex items-center justify-between mb-4">
            <Dialog.Title className="font-display text-xl text-ink">
              BibTeX Citation
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-full p-2 text-ink-muted hover:text-ink hover:bg-surface-low transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label="Close BibTeX dialog"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          <pre
            tabIndex={0}
            role="region"
            aria-label="BibTeX citation"
            className="bg-[#0e1314] text-[#edf2f0] border border-[#232c2b] text-xs font-mono leading-relaxed p-4 rounded-xl min-h-0 overflow-auto mb-5 whitespace-pre-wrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {bibtex}
          </pre>
          <div>
            <button
              type="button"
              onClick={() => copy(bibtex)}
              disabled={status === "copying"}
              aria-busy={status === "copying"}
              aria-label={
                copied
                  ? "BibTeX citation copied to clipboard"
                  : "Copy BibTeX citation to clipboard"
              }
              title={copied ? "Copied!" : "Copy BibTeX to clipboard"}
              className="inline-flex items-center gap-2 text-sm font-medium text-white bg-brand px-4 py-2.5 rounded-full hover:bg-brand-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card"
            >
              {copied ? (
                <>
                  <Check size={14} aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" />
                  <span>Copy to clipboard</span>
                </>
              )}
            </button>
            <span
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={status === "error" ? "block text-sm text-accent mt-2" : "sr-only"}
            >
              {status === "error"
                ? "Copy failed. Select the citation and copy it manually, or try again."
                : copied
                  ? "BibTeX citation copied to clipboard"
                  : ""}
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
