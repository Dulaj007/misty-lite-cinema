import {
  Armchair,
  Check,
  Maximize,
  Projector,
  Sofa,
  UtensilsCrossed,
  Volume2,
  type LucideIcon,
} from "lucide-react";

const rules: [RegExp, LucideIcon][] = [
  [/project|laser|4k/i, Projector],
  [/sound|audio|speaker/i, Volume2],
  [/dining|food|menu/i, UtensilsCrossed],
  [/lounge|couple|box/i, Sofa],
  [/seat|recliner/i, Armchair],
  [/screen|giant/i, Maximize],
];

export function featureIcon(text: string): LucideIcon {
  return rules.find(([re]) => re.test(text))?.[1] ?? Check;
}
