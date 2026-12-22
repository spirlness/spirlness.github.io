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
  award: "w-4 h-4 text-accent",
  book: "w-4 h-4 text-brand",
  graduation: "w-4 h-4 text-teal-700",
  project: "w-4 h-4 text-brand",
  publication: "w-4 h-4 text-accent",
  blog: "w-4 h-4 text-stone-700",
};
