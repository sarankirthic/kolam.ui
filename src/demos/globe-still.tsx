import { LAND_MASK_HEIGHT, LAND_MASK_RLE, LAND_MASK_WIDTH } from "@/components/ui/kolam/globe/landMask";

/** A still drawing of the region globe for its card, so the home page never loads three.js. */
function dots(longitude: number, tilt: number, roll: number) {
  const rad = Math.PI / 180;
  const land = LAND_MASK_RLE.split("|").map((row) => row.split(".").map((run) => parseInt(run, 16)));
  const isLand = (lat: number, lon: number) => {
    let x = Math.floor((((lon + 540) % 360) / 360) * LAND_MASK_WIDTH);
    const row = land[Math.min(LAND_MASK_HEIGHT - 1, Math.floor(((90 - lat) / 180) * LAND_MASK_HEIGHT))];
    let on = false;
    for (const run of row) {
      if (x < run) return on;
      x -= run;
      on = !on;
    }
    return false;
  };
  let near = "";
  let edge = "";
  for (let lat = -58; lat < 84; lat += 2.7) {
    const columns = Math.round((360 * Math.cos(lat * rad)) / 2.7);
    for (let i = 0; i < columns; i++) {
      const lon = (i / columns) * 360 - 180;
      if (!isLand(lat, lon)) continue;
      const a = (lon - longitude) * rad;
      const x = Math.cos(lat * rad) * Math.sin(a);
      const y0 = Math.sin(lat * rad);
      const z0 = Math.cos(lat * rad) * Math.cos(a);
      const y = y0 * Math.cos(tilt * rad) - z0 * Math.sin(tilt * rad);
      const z = y0 * Math.sin(tilt * rad) + z0 * Math.cos(tilt * rad);
      if (z < 0.08) continue;
      const px = x * Math.cos(roll * rad) + y * Math.sin(roll * rad);
      const py = y * Math.cos(roll * rad) - x * Math.sin(roll * rad);
      const dot = `M${(100 + px * 92).toFixed(1)} ${(100 - py * 92).toFixed(1)}h0`;
      if (z > 0.45) near += dot;
      else edge += dot;
    }
  }
  return { near, edge };
}

const { near, edge } = dots(75, 24, 16);

export const GlobeStill = () => (
  <svg viewBox="0 0 200 200" width="230" height="230" aria-hidden fill="none" stroke="#ff5a1f" strokeLinecap="round">
    <circle cx="100" cy="100" r="96" stroke="none" fill="#ff5a1f" fillOpacity=".05" />
    <path d={edge} strokeWidth="1.6" strokeOpacity=".45" />
    <path d={near} strokeWidth="2.1" />
  </svg>
);
