import type { RegionIconName } from "../types";

/** 24×24 stroke icons. Shared by the React badges and the vanilla preview. */
export const ICONS: Record<RegionIconName, string[]> = {
  user: ["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2", "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"],
  database: [
    "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Z",
    "M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6",
    "M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
  ],
  server: ["M3 4h18v6H3z", "M3 14h18v6H3z", "M7 7h.01", "M7 17h.01"],
  cloud: ["M17.5 19H8a6 6 0 1 1 5.7-7.9A4.5 4.5 0 1 1 17.5 19Z"],
  globe: [
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
    "M3 12h18",
    "M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z",
  ],
  shield: ["M12 3 4 6v6c0 4.4 3.4 8.3 8 9 4.6-.7 8-4.6 8-9V6l-8-3Z"],
  bolt: ["M13 2 4 14h7l-1 8 9-12h-7l1-8Z"],
  pipeline: ["M3 4h7v5H3z", "M14 15h7v5h-7z", "M6.5 9v2.5a3.5 3.5 0 0 0 3.5 3.5h4"],
  warehouse: ["M12 3 2 8l10 5 10-5-10-5Z", "M2 12.5l10 5 10-5", "M2 17l10 5 10-5"],
  monitor: ["M22 12h-4l-3 8-6-16-3 8H2"],
  dashboard: ["M3 3v18h18", "M8 17v-5", "M13 17V8", "M18 17v-8"],
};

export function iconSvg(name: RegionIconName, color: string, size: number): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(ICONS[name] ?? ICONS.user).map((d) => `<path d="${d}"/>`).join("")}</svg>`;
}
