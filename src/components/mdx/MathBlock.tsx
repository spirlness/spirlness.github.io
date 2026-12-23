import React from "react";
import katex from "katex";
import { assertSafeMathUrls, isTrustedMathUrl } from "@/lib/math-safety";
import { MathCopyButton } from "./MathCopyButton";

interface MathBlockProps {
  equation: string;
  id?: string;
  label?: string;
}

/**
 * MathBlock component for displaying numbered equations using KaTeX.
 *
 * Safety: `equation` is fail-closed through `assertSafeMathUrls` (dangerous
 * `\href{}`/`\url{}` schemes throw at build time) and rendered with a
 * least-privilege `trust` callback, so only http(s) links become `<a>`.
 */
export const MathBlock: React.FC<MathBlockProps> = ({ equation, id, label }) => {
  assertSafeMathUrls(equation, "MathBlock equation");
  const html = katex.renderToString(equation, {
    displayMode: true,
    throwOnError: false,
    strict: true,
    trust: isTrustedMathUrl,
  });

  return (
    <div
      className="group/math my-8 relative rounded-xl border border-transparent px-3 py-2 transition-colors hover:border-outline-subtle hover:bg-surface-card/70"
      id={id}
    >
      <div className="absolute right-2 top-1.5 z-10">
        <MathCopyButton equation={equation} />
      </div>
      <div
        dangerouslySetInnerHTML={{ __html: html }}
        className="overflow-x-auto overflow-y-hidden py-2 pr-10"
      />
      {label && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 rounded bg-surface/85 px-1.5 font-mono text-xs text-ink-muted">
          ({label})
        </div>
      )}
    </div>
  );
};

export default MathBlock;
