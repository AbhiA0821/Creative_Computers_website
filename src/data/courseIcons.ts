import {
  Building2,
  Cog,
  Cpu,
  DraftingCompass,
  Layers,
  type LucideIcon,
  Package,
  Palette,
  Scissors,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';

const COURSE_ICON_MAP: Record<string, LucideIcon> = {
  'cad-mechanical-design': Cog,
  'cad-sheet-metal': Layers,
  'cad-civil-architecture': Building2,
  'cad-interior-design': Palette,
  'cad-electrical-design': Zap,
  'cad-textile-design': Scissors,
  'cad-packaging-design': Package,
  'sketchup-vray': DraftingCompass,
  'cam-programming': Wrench,
  'cnc-vmc-hmc-programming': Cog,
  'cae-analysis': Cpu,
};

/** Returns the consistent Lucide icon component for a course ID. */
export function getCourseIcon(id: string): LucideIcon {
  return COURSE_ICON_MAP[id] ?? Sparkles;
}
