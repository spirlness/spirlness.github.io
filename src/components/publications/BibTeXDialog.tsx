"use client";

import * as Dialog from "@radix-ui/react-dialog";

import { Check, X } from "lucide-react";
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
    <Dialog.Root open onOpenChange={nextOpen => { if (!nextOpen) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-stone-950/35 backdrop-blur-[2px]" />
        <Dialog.Content
          aria-modal="true"
          onCloseAutoFocus={event => { event.preventDefault(); restoreFocus(); }}
          className="fixed left-1/2 top-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 grid-rows-[auto_minmax(0,1fr)_auto] rounded-2xl border border-outline-subtle bg-surface-card p-6 shadow-[0_24px_60px_-24px_rgba(21,54,53,0.45)]"
        >
          <Dialog.Description className="sr-only">
            Copy the BibTeX citation for this publication.
          </Dialog.Description>
          <div className="mb-4 flex items-center justify-between">
            <Dialog.Title className="font-display text-2xl tracking-[-0.015em] text-stone-950">
              BibTeX Citation
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full p-2 text-stone-500 transition-colors hover:bg-surface-low hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
            className="mb-5 min-h-0 overflow-auto whitespace-pre-wrap rounded-xl border border-stone-800 bg-[#122625] p-4 font-mono text-xs leading-relaxed text-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-brand px-5 py-2 font-sans text-sm font-medium text-white transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              {copied ? (
                <>
                  <Check size={14} aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                "Copy to clipboard"
              )}
            </button>
            <span
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={status === "error" ? "mt-2 block font-sans text-sm text-accent" : "sr-only"}
            >
              {status === "error" ? "Copy failed. Select the citation and copy it manually, or try again." : copied ? "BibTeX citation copied to clipboard" : ""}
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
