import type { ProjectCategory, ProjectStatus } from "@/lib/content-schemas";

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  "open-source": "Open Source",
  research: "Research",
  tool: "Tool",
  dataset: "Dataset",
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  active: "Active",
  maintained: "Maintained",
  archived: "Archived",
  wip: "In Progress",
};

const STATUS_STYLE: Record<ProjectStatus, { text: string; bg: string; dot: string }> = {
  active: {
    text: "text-[var(--status-active)]",
    bg: "bg-[var(--status-active-bg)]",
    dot: "bg-[var(--status-active)]",
  },
  maintained: {
    text: "text-[var(--status-maintained)]",
    bg: "bg-[var(--status-maintained-bg)]",
    dot: "bg-[var(--status-maintained)]",
  },
  wip: {
    text: "text-[var(--status-wip)]",
    bg: "bg-[var(--status-wip-bg)]",
    dot: "bg-[var(--status-wip)]",
  },
  archived: {
    text: "text-[var(--status-archived)]",
    bg: "bg-[var(--status-archived-bg)]",
    dot: "bg-[var(--status-archived)]",
  },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const style = STATUS_STYLE[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-sans text-xs font-medium ${style.bg} ${style.text}`}
    >
      <span className={`size-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      <span>{PROJECT_STATUS_LABELS[status]}</span>
    </span>
  );
}
