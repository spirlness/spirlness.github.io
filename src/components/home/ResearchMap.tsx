"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SmartLink } from "@/components/ui/SmartLink";

type StageId = "all" | "symmetry" | "representation" | "generalization";

interface StageInfo {
  id: Exclude<StageId, "all">;
  step: string;
  label: string;
  caption: string;
  ctaLabel: string;
  ctaHref: string;
}

const STAGES: readonly StageInfo[] = [
  {
    id: "symmetry",
    step: "01",
    label: "Symmetry",
    caption:
      "Embedding conservation laws and physical invariances directly into neural architectures.",
    ctaLabel: "Explore projects",
    ctaHref: "/projects/",
  },
  {
    id: "representation",
    step: "02",
    label: "Representation",
    caption:
      "Pairing learned latent dynamics with symbolic constraints so models preserve physical structure.",
    ctaLabel: "Read essays",
    ctaHref: "/blog/",
  },
  {
    id: "generalization",
    step: "03",
    label: "Generalization",
    caption:
      "Certifying stability and extrapolation under distribution shift, noise, and low-data regimes.",
    ctaLabel: "View publications",
    ctaHref: "/publications/",
  },
] as const;

export function ResearchMap() {
  const [activeStage, setActiveStage] = useState<StageId>("all");

  const activeInfo = STAGES.find((stage) => stage.id === activeStage) ?? null;
  const stageOpacity = (id: Exclude<StageId, "all">) =>
    activeStage === "all" || activeStage === id ? 1 : 0.34;
  const isHighlighted = (id: Exclude<StageId, "all">) => activeStage === id;

  function toggleStage(id: Exclude<StageId, "all">) {
    setActiveStage((current) => (current === id ? "all" : id));
  }

  return (
    <figure className="relative overflow-hidden rounded-[1.25rem] border border-white/10 bg-[#153635] text-white shadow-[0_24px_60px_-32px_rgba(12,32,31,0.72)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 px-5 py-3.5 font-sans text-xs text-white/75 sm:px-6">
        <span className="font-medium tracking-wide">Research atlas</span>
        <div className="flex items-center gap-1" role="group" aria-label="Highlight research stage">
          <button
            type="button"
            onClick={() => setActiveStage("all")}
            aria-pressed={activeStage === "all"}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c5ad] ${
              activeStage === "all"
                ? "bg-white/18 text-white"
                : "text-white/65 hover:bg-white/10 hover:text-white"
            }`}
          >
            All
          </button>
          {STAGES.map((stage) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => toggleStage(stage.id)}
              aria-pressed={activeStage === stage.id}
              className={`rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c5ad] ${
                activeStage === stage.id
                  ? "bg-[#e6b197]/25 text-[#f7d5c2]"
                  : "text-white/65 hover:bg-white/10 hover:text-white"
              }`}
            >
              {stage.step}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 560 400"
        role="img"
        aria-labelledby="research-map-title research-map-description"
        className="block h-auto w-full select-none"
      >
        <title id="research-map-title">A map connecting symmetry, dynamics and generalization</title>
        <desc id="research-map-description">A conceptual diagram showing symmetric trajectories transformed into a learned representation, then extended beyond observed data.</desc>
        <defs>
          <marker id="map-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#9dbeb4" />
          </marker>
          <marker id="map-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f0c5ad" />
          </marker>
          <pattern id="map-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#c2d6cc" strokeOpacity="0.07" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="560" height="400" fill="url(#map-grid)" />

        {/* Stage 01: Symmetry */}
        <g
          onClick={() => toggleStage("symmetry")}
          className="cursor-pointer transition-opacity duration-300"
          style={{ opacity: stageOpacity("symmetry") }}
        >
          <rect x="16" y="18" width="164" height="292" rx="14" fill={isHighlighted("symmetry") ? "rgba(230, 177, 151, 0.08)" : "transparent"} />
          <text x="34" y="45" fontFamily="var(--font-sans)" fontSize="12" fill={isHighlighted("symmetry") ? "#f7d5c2" : "#e2ece5"}>
            01 / Symmetry
          </text>
          <g transform="translate(98 178)" fill="none">
            <ellipse rx="62" ry="86" stroke="#8baea3" strokeWidth={isHighlighted("symmetry") ? "1.4" : "1"} transform="rotate(38)" />
            <ellipse rx="62" ry="86" stroke="#8baea3" strokeWidth={isHighlighted("symmetry") ? "1.4" : "1"} transform="rotate(-38)" />
            <ellipse rx="62" ry="62" stroke="#d38b68" strokeWidth="1.5" strokeDasharray="3 6" />
            <path d="M-52 31C-62-23-13-68 22-50C57-31 67 12 32 44C-3 76-48 52-52 31Z" stroke="#e6b197" strokeWidth={isHighlighted("symmetry") ? "2.6" : "2"} />
            <circle r={isHighlighted("symmetry") ? "6.5" : "5"} fill="#f0c5ad" />
            <circle cx="22" cy="-50" r="4" fill="#e6b197" />
            <circle cx="32" cy="44" r="4" fill="#e6b197" />
          </g>
          <text x="98" y="290" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="12" fill="#aac5bb">
            Invariances in physical systems
          </text>
        </g>

        <path
          d="M174 178H210"
          stroke={activeStage === "symmetry" || activeStage === "representation" ? "#f0c5ad" : "#9dbeb4"}
          strokeWidth={activeStage === "symmetry" || activeStage === "representation" ? "1.5" : "1"}
          markerEnd={activeStage === "symmetry" || activeStage === "representation" ? "url(#map-arrow-active)" : "url(#map-arrow)"}
        />

        {/* Stage 02: Representation */}
        <g
          onClick={() => toggleStage("representation")}
          className="cursor-pointer transition-opacity duration-300"
          style={{ opacity: stageOpacity("representation") }}
        >
          <rect x="206" y="18" width="154" height="292" rx="14" fill={isHighlighted("representation") ? "rgba(230, 177, 151, 0.08)" : "transparent"} />
          <text x="222" y="45" fontFamily="var(--font-sans)" fontSize="12" fill={isHighlighted("representation") ? "#f7d5c2" : "#e2ece5"}>
            02 / Representation
          </text>
          <g transform="translate(283 178)">
            <path d="M-31-64L31-64L31-10L-31-10ZM-31 12L31 12L31 66L-31 66Z" fill="#204846" stroke={isHighlighted("representation") ? "#e6b197" : "#547b70"} strokeWidth={isHighlighted("representation") ? "1.5" : "1"} />
            <g stroke="#b4cec0" strokeWidth="1.2">
              <path d="M-31-52L31-26M-31-26L31-52M-31 26L31 53M-31 53L31 26" />
              <path d="M-31-26L-31 26M31-26L31 26" strokeDasharray="3 4" />
            </g>
            <g fill="#e6b197">
              <circle cx="-31" cy="-52" r="4" /><circle cx="31" cy="-52" r="4" />
              <circle cx="-31" cy="-26" r="4" /><circle cx="31" cy="-26" r="4" />
              <circle cx="-31" cy="26" r="4" /><circle cx="31" cy="26" r="4" />
              <circle cx="-31" cy="53" r="4" /><circle cx="31" cy="53" r="4" />
            </g>
          </g>
          <text x="283" y="290" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="12" fill="#aac5bb">
            Learning with constraints
          </text>
        </g>

        <path
          d="M352 178H386"
          stroke={activeStage === "representation" || activeStage === "generalization" ? "#f0c5ad" : "#9dbeb4"}
          strokeWidth={activeStage === "representation" || activeStage === "generalization" ? "1.5" : "1"}
          markerEnd={activeStage === "representation" || activeStage === "generalization" ? "url(#map-arrow-active)" : "url(#map-arrow)"}
        />

        {/* Stage 03: Generalization */}
        <g
          onClick={() => toggleStage("generalization")}
          className="cursor-pointer transition-opacity duration-300"
          style={{ opacity: stageOpacity("generalization") }}
        >
          <rect x="382" y="18" width="164" height="292" rx="14" fill={isHighlighted("generalization") ? "rgba(230, 177, 151, 0.08)" : "transparent"} />
          <text x="414" y="45" fontFamily="var(--font-sans)" fontSize="12" fill={isHighlighted("generalization") ? "#f7d5c2" : "#e2ece5"}>
            03 / Generalization
          </text>
          <g transform="translate(454 178)" fill="none">
            <path d="M-50 75V-75M-50 75H55" stroke="#70968a" strokeWidth="1" />
            <path d="M-42 44C-21 38-21-3 0-11C21-19 19-47 44-58" stroke="#e6b197" strokeWidth={isHighlighted("generalization") ? "2.6" : "2"} />
            <path d="M5-14C24-21 22-51 49-67" stroke="#e6b197" strokeWidth="2" strokeDasharray="4 5" />
            <path d="M-42 56C-20 47-9 8 8-4C26-18 27-33 44-39" stroke="#88afa0" strokeWidth="1.5" />
            <g fill="#e6b197">
              <circle cx="-42" cy="44" r="3" /><circle cx="-19" cy="17" r="3" />
              <circle cx="0" cy="-11" r="3" />
            </g>
            <circle cx="44" cy="-58" r={isHighlighted("generalization") ? "5.5" : "4"} fill="#153635" stroke="#e6b197" strokeWidth="1.5" />
          </g>
          <text x="454" y="290" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="12" fill="#aac5bb">
            Beyond the observed regime
          </text>
        </g>

        <path d="M34 332H526" stroke="#52796e" />
        <text x="34" y="360" fontFamily="var(--font-serif)" fontSize="17" fontStyle="italic" fill="#e2ece5">
          Can the structure of nature teach models how to learn?
        </text>
      </svg>

      <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 px-5 py-4 font-sans text-xs leading-relaxed text-white/75 sm:px-6">
        <span className="min-w-0 flex-1">
          {activeInfo ? (
            <>
              <strong className="font-medium text-[#f7d5c2]">
                {activeInfo.step} / {activeInfo.label}:
              </strong>{" "}
              {activeInfo.caption}
            </>
          ) : (
            "A conceptual map of the research themes explored here. Select 01–03 to inspect each stage."
          )}
        </span>
        {activeInfo && (
          <SmartLink
            href={activeInfo.ctaHref}
            className="inline-flex shrink-0 items-center gap-1 font-medium text-[#f7d5c2] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c5ad] rounded-sm"
          >
            <span>{activeInfo.ctaLabel}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </SmartLink>
        )}
      </figcaption>
    </figure>
  );
}
