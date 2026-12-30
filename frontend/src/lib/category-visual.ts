import {
  AppWindow,
  AudioLines,
  Bot,
  BookOpen,
  Clapperboard,
  Code,
  FileText,
  Film,
  GraduationCap,
  Layers,
  Package,
  Palette,
  PenTool,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import type { CategorySummary } from "@/types/api";

export type Tone = "blue" | "red" | "green" | "amber" | "purple" | "pink" | "slate";

/**
 * Full class strings (not built dynamically) so Tailwind's scanner sees
 * them. Every colour resolves through the semantic tile tokens.
 */
export const TONE_CLASSES: Record<Tone, string> = {
  blue: "bg-tile-blue-bg text-tile-blue-fg",
  red: "bg-tile-red-bg text-tile-red-fg",
  green: "bg-tile-green-bg text-tile-green-fg",
  amber: "bg-tile-amber-bg text-tile-amber-fg",
  purple: "bg-tile-purple-bg text-tile-purple-fg",
  pink: "bg-tile-pink-bg text-tile-pink-fg",
  slate: "bg-tile-slate-bg text-tile-slate-fg",
};

interface CategoryVisual {
  icon: LucideIcon;
  tone: Tone;
}

/**
 * Presentation for the known storefront categories. Category names are
 * free text in the database; anything not listed here gets a neutral
 * package icon, so adding a new category never breaks the UI.
 */
const VISUALS: Record<string, CategoryVisual> = {
  "Website Templates": { icon: Code, tone: "blue" },
  "Source Code": { icon: AppWindow, tone: "blue" },
  "n8n Workflows": { icon: Workflow, tone: "red" },
  "AI Automation": { icon: Bot, tone: "purple" },
  "LUTs & Presets": { icon: Palette, tone: "amber" },
  "Video Editing Assets": { icon: Film, tone: "purple" },
  "Filmmaker Bundle": { icon: Clapperboard, tone: "slate" },
  "Motion Graphics": { icon: Layers, tone: "pink" },
  "AI Prompts": { icon: Sparkles, tone: "green" },
  "Audio Assets": { icon: AudioLines, tone: "green" },
  "Scripts & Templates": { icon: FileText, tone: "blue" },
  "Design Assets": { icon: PenTool, tone: "amber" },
  Courses: { icon: GraduationCap, tone: "purple" },
  "Ebooks & PDFs": { icon: BookOpen, tone: "red" },
};

const FALLBACK: CategoryVisual = { icon: Package, tone: "blue" };

export function categoryVisual(name: string): CategoryVisual {
  return VISUALS[name] ?? FALLBACK;
}

/** Display order for known categories; unknown ones follow alphabetically. */
const ORDER = Object.keys(VISUALS);

export function sortCategories(categories: CategorySummary[]): CategorySummary[] {
  const rank = (name: string) => {
    const index = ORDER.indexOf(name);
    return index === -1 ? ORDER.length : index;
  };
  return [...categories].sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
}

/** Largest categories first; ties fall back to the display order. */
export function topCategories(categories: CategorySummary[], limit: number): CategorySummary[] {
  return [...sortCategories(categories)].sort((a, b) => b.count - a.count).slice(0, limit);
}

/** Order of the home-page icon row; remaining slots fill from the display order. */
const QUICK_ORDER = ["Website Templates", "n8n Workflows", "LUTs & Presets", "Filmmaker Bundle", "AI Prompts"];

export function quickCategories(categories: CategorySummary[], limit: number): CategorySummary[] {
  const preferred = QUICK_ORDER.flatMap((name) => categories.filter((c) => c.name === name));
  const rest = sortCategories(categories).filter((c) => !QUICK_ORDER.includes(c.name));
  return [...preferred, ...rest].slice(0, limit);
}
