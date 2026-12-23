import {
  Award,
  BookOpen,
  FileText,
  Folder,
  GraduationCap,
  Newspaper,
  type LucideIcon,
} from "lucide-react";
import { updateIcons, type UpdateIcon } from "./content-schemas";

export const updateIconNames: readonly UpdateIcon[] = updateIcons;

export const updateIconComponents: Record<UpdateIcon, LucideIcon> = {
  award: Award,
  book: BookOpen,
  graduation: GraduationCap,
  project: Folder,
  publication: FileText,
  blog: Newspaper,
};

export const updateIconClassName: Record<UpdateIcon, string> = {
  award: "w-4 h-4 text-[var(--status-wip)]",
  book: "w-4 h-4 text-[var(--status-maintained)]",
  graduation: "w-4 h-4 text-accent",
  project: "w-4 h-4 text-[var(--status-active)]",
  publication: "w-4 h-4 text-accent",
  blog: "w-4 h-4 text-ink-secondary",
};
