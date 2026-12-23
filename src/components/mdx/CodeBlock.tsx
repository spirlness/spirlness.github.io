"use client";

import { useRef } from "react";
import { AlertCircle, Check, Copy } from "lucide-react";
import { useClipboard } from "@/hooks/useClipboard";

interface CodeBlockProps extends React.HTMLAttributes<HTMLPreElement> {
  "data-language"?: string;
}

const languageLabels: Record<string, string> = {
  bash: "Shell", sh: "Shell", shell: "Shell", zsh: "Shell",
  js: "JavaScript", javascript: "JavaScript", jsx: "JSX",
  ts: "TypeScript", typescript: "TypeScript", tsx: "TSX",
  py: "Python", python: "Python", json: "JSON", css: "CSS",
  html: "HTML", sql: "SQL", yaml: "YAML", yml: "YAML",
  md: "Markdown", markdown: "Markdown", text: "Plain text", plaintext: "Plain text",
};

/** Shiki renders tokens at build time; this shell only handles interaction. */
export function CodeBlock({
  children,
  className = "",
  "data-language": language = "text",
  tabIndex = 0,
  ...props
}: CodeBlockProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const copying = useRef(false);
  const { status, copy } = useClipboard();
  const copied = status === "copied";
  const key = language.toLowerCase();
  const label = Object.hasOwn(languageLabels, key) ? languageLabels[key] : language;

  async function copyCode() {
    // aria-disabled keeps keyboard focus; guard writes synchronously as well.
    if (copying.current) return;
    copying.current = true;
    const pre = preRef.current;
    try {
      await copy((pre?.querySelector("code") ?? pre)?.textContent ?? "");
    } finally {
      copying.current = false;
    }
  }

  return (
    <div
      data-code-block
      className="not-prose my-8 min-w-0 max-w-full overflow-hidden rounded-xl border border-[#2a3332] bg-[#0e1314] shadow-[0_14px_34px_-22px_rgba(10,16,16,0.65)]"
    >
      <div
        lang="en"
        className="flex items-center justify-between gap-4 border-b border-[#232c2b] bg-[#151c1d] px-4 py-1.5"
      >
        <span className="truncate font-mono text-xs font-medium tracking-wide text-[#a7b5b1]">
          {label}
        </span>
        <button
          type="button"
          onClick={copyCode}
          aria-disabled={status === "copying"}
          aria-busy={status === "copying"}
          aria-label="Copy code"
          title={copied ? "Copied!" : "Copy code"}
          className={`inline-flex min-h-9 min-w-20 shrink-0 items-center justify-center gap-1.5 rounded-md px-2.5 font-sans text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0835f] aria-disabled:cursor-wait aria-disabled:opacity-60 ${
            copied
              ? "bg-[#1f3b35] text-[#8fd9ba]"
              : "text-[#c4cfcc] hover:bg-[#232f2e] hover:text-white"
          }`}
        >
          {copied ? (
            <Check size={14} aria-hidden="true" />
          ) : status === "error" ? (
            <AlertCircle size={14} aria-hidden="true" />
          ) : (
            <Copy size={14} aria-hidden="true" />
          )}
          <span>
            {copied
              ? "Copied"
              : status === "error"
                ? "Retry"
                : status === "copying"
                  ? "Copying…"
                  : "Copy"}
          </span>
        </button>
      </div>
      <pre
        {...props}
        ref={preRef}
        role="region"
        data-language={language}
        tabIndex={tabIndex}
        aria-label={props["aria-label"] ?? `${label} code`}
        className={`m-0 min-w-0 max-w-full overflow-x-auto bg-transparent p-4 font-mono text-[13px] leading-6 text-[#edf2f0] [tab-size:2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#e0835f] ${className}`}
      >
        {children}
      </pre>
      <span
        role="status"
        lang="en"
        aria-atomic="true"
        className={
          status === "error"
            ? "block border-t border-[#232c2b] px-4 py-3 text-xs text-[#eba083]"
            : "sr-only"
        }
      >
        {status === "error"
          ? "Copy failed. Select the code and copy it manually, or try again."
          : copied
            ? "Code copied to clipboard"
            : ""}
      </span>
    </div>
  );
}
