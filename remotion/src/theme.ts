// Sid Explains style kit: one dark base, one accent colour per category.
export const BG = "#0B1026";
export const INK = "#FFFFFF";
export const HIGHLIGHT = "#FFD60A";
export const FONT = "Poppins, 'Noto Sans', 'DejaVu Sans', Arial, sans-serif";

export const ACCENTS: Record<string, string> = {
  body: "#FF6B6B",
  space: "#8B5CF6",
  tech: "#3B82F6",
  history: "#F59E0B",
  geography: "#22C55E",
  psychology: "#EC4899",
  how: "#FACC15",
};

export const accentFor = (category: string) => ACCENTS[category] ?? ACCENTS.space;
