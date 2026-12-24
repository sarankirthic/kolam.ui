import { Vector3 } from "three";
import { LAND_MASK_HEIGHT, LAND_MASK_RLE, LAND_MASK_WIDTH } from "./landMask";
import type { RegionTone } from "./types";

export const DEG = Math.PI / 180;

/** lat/lon (degrees) → point on a sphere. +Y is north, lon 0 on +X. */
export function latLonToVector3(lat: number, lon: number, r = 1, out = new Vector3()): Vector3 {
  const phi = (90 - lat) * DEG;
  const theta = (lon + 180) * DEG;
  return out.set(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

/** Y rotation that puts `lon` in front of a camera on +Z. */
export const yawForLongitude = (lon: number) => -Math.PI / 2 - lon * DEG;

// ---------------------------------------------------------------- land mask
let mask: Uint8Array | null = null;
function decode(): Uint8Array {
  if (mask) return mask;
  const out = new Uint8Array(LAND_MASK_WIDTH * LAND_MASK_HEIGHT);
  LAND_MASK_RLE.split("|").forEach((row, y) => {
    let x = 0,
      v = 0;
    for (const run of row.split(".")) {
      const n = parseInt(run, 16);
      if (v) out.fill(1, y * LAND_MASK_WIDTH + x, y * LAND_MASK_WIDTH + x + n);
      x += n;
      v ^= 1;
    }
  });
  return (mask = out);
}
/** The decoded land mask (720×360, row 0 = north, 1 = land). */
export function landMaskData(): Uint8Array {
  return decode();
}
export function isLand(lat: number, lon: number): boolean {
  const m = decode();
  const l = (((lon + 180) % 360) + 360) % 360;
  const x = Math.min(LAND_MASK_WIDTH - 1, Math.floor((l / 360) * LAND_MASK_WIDTH));
  const y = Math.min(LAND_MASK_HEIGHT - 1, Math.max(0, Math.floor(((90 - lat) / 180) * LAND_MASK_HEIGHT)));
  return m[y * LAND_MASK_WIDTH + x] === 1;
}

/**
 * Land dots. "grid": tiles in latitude rows, each row's columns evenly spaced so tiles
 * stay square-ish and narrow toward the poles. "fibonacci": an even spiral (no rows).
 * `density` is the number of points the full sphere would have.
 */
export function landDots(density: number, minLat: number, layout: "grid" | "fibonacci" = "fibonacci") {
  if (layout === "grid") {
    const step = Math.sqrt((4 * Math.PI) / Math.max(1000, density)) / DEG; // degrees between tiles
    const pos: number[] = [],
      rnd: number[] = [];
    let s = 7;
    const v = new Vector3();
    for (let lat = -90 + step / 2; lat < 90; lat += step) {
      if (lat < minLat) continue;
      const cols = Math.max(1, Math.round((360 * Math.cos(lat * DEG)) / step));
      for (let c = 0; c < cols; c++) {
        const lon = -180 + ((c + 0.5) / cols) * 360;
        if (!isLand(lat, lon)) continue;
        latLonToVector3(lat, lon, 1, v);
        pos.push(v.x, v.y, v.z);
        rnd.push((s = (s * 16807) % 2147483647) / 2147483647);
      }
    }
    return { positions: new Float32Array(pos), random: new Float32Array(rnd) };
  }
  const n = Math.max(1000, Math.floor(density));
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pos: number[] = [],
    rnd: number[] = [];
  let s = 7;
  const v = new Vector3();
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5) / n) * 2;
    const lat = Math.asin(y) / DEG;
    const lon = (((((golden * i) / DEG) % 360) + 360) % 360) - 180;
    if (lat < minLat || !isLand(lat, lon)) continue;
    latLonToVector3(lat, lon, 1, v);
    pos.push(v.x, v.y, v.z);
    rnd.push((s = (s * 16807) % 2147483647) / 2147483647);
  }
  return { positions: new Float32Array(pos), random: new Float32Array(rnd) };
}

/** Great-circle arc lifted above the surface, pre-sampled. */
export function arcSamples(a: Vector3, b: Vector3, lift = 1, segments = 72): Float32Array {
  const ua = a.clone().normalize(),
    ub = b.clone().normalize();
  const ang = ua.angleTo(ub);
  // short local hops hug the surface; long links climb high enough to clear the horizon
  const h = (0.035 + 0.3 * Math.pow(ang / Math.PI, 1.1)) * lift;
  const sinA = Math.sin(ang) || 1e-6;
  const out = new Float32Array((segments + 1) * 3);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const wa = Math.sin((1 - t) * ang) / sinA,
      wb = Math.sin(t * ang) / sinA;
    const x = ua.x * wa + ub.x * wb,
      y = ua.y * wa + ub.y * wb,
      z = ua.z * wa + ub.z * wb;
    const r = (1.004 + h * Math.sin(Math.PI * t)) / (Math.hypot(x, y, z) || 1);
    out.set([x * r, y * r, z * r], i * 3);
  }
  return out;
}

// ---------------------------------------------------------------- heat

/**
 * Static heat per dot from city points: each adds value × exp(-angle²/radius²),
 * the sum is soft-capped to 0..1 with 1 - exp(-1.6 × sum).
 */
export function heatField(
  positions: Float32Array,
  points: { latitude: number; longitude: number; value: number; radius?: number }[],
  defaultRadius = 9,
  scale = 1,
): Float32Array {
  const n = positions.length / 3;
  const out = new Float32Array(n);
  const src = points
    .filter((p) => p.value > 0)
    .map((p) => {
      const v = latLonToVector3(p.latitude, p.longitude, 1);
      const r = (p.radius ?? defaultRadius) * DEG;
      return { x: v.x, y: v.y, z: v.z, w: p.value * scale, inv: 1 / (r * r) };
    });
  if (!src.length) return out;
  for (let i = 0; i < n; i++) {
    const x = positions[i * 3],
      y = positions[i * 3 + 1],
      z = positions[i * 3 + 2];
    let sum = 0;
    for (const s of src) {
      const d2 = (2 - 2 * (x * s.x + y * s.y + z * s.z)) * s.inv; // ≈ angle² / r²
      if (d2 < 9) sum += s.w * Math.exp(-d2);
    }
    out[i] = 1 - Math.exp(-1.6 * sum);
  }
  return out;
}

// ---------------------------------------------------------------- palette
export interface RegionPalette {
  dots: string;
  body: string;
  bodyOpacity: number;
  rim: string;
  rimStrength: number;
  graticule: string;
  graticuleOpacity: number;
  atmosphere: string;
  atmosphereOpacity: number;
  /** Shading floor for dots on the unlit side (0–1). */
  shadow: number;
  /** Heat ramp: low, mid, high. */
  heat: [string, string, string];
  card: { bg: string; text: string; border: string };
  marker: { outlineBg: string };
}

export function luminance(css: string): number | null {
  const m = css.trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}

export function resolveSurface(
  p: { background?: "transparent" | "white"; backgroundColor?: string; transparent?: boolean },
  tone: RegionTone,
): { css: string; tone: "light" | "dark" } {
  const css = p.transparent
    ? "transparent"
    : (p.backgroundColor ?? (p.background === "white" ? "#FFFFFF" : "transparent"));
  if (tone !== "auto") return { css, tone };
  const l = !p.transparent && p.backgroundColor ? luminance(p.backgroundColor) : null;
  return { css, tone: l !== null && l < 0.4 ? "dark" : "light" };
}

export function palette(tone: "light" | "dark", accent: string, dot?: string): RegionPalette {
  return tone === "dark"
    ? {
        dots: dot ?? accent,
        body: "#141414",
        bodyOpacity: 0.94,
        rim: accent,
        rimStrength: 0.18,
        graticule: "#8a7a72",
        graticuleOpacity: 0.16,
        atmosphere: accent,
        atmosphereOpacity: 0.14,
        shadow: 0.12,
        heat: ["#7a2a15", "#ff5a1f", "#fd190d"],
        card: { bg: "rgba(20,20,20,0.72)", text: "#e9dcd6", border: accent },
        marker: { outlineBg: "#161616" },
      }
    : {
        dots: dot ?? accent,
        body: accent,
        bodyOpacity: 0.025,
        rim: accent,
        rimStrength: 0.1,
        graticule: "#b9a69d",
        graticuleOpacity: 0.28,
        atmosphere: accent,
        atmosphereOpacity: 0.16,
        shadow: 0.3,
        heat: ["#ec8d68", "#ff5a1f", "#fd190d"],
        card: { bg: "rgba(255,255,255,0.86)", text: "#3b2a23", border: accent },
        marker: { outlineBg: "#ffffff" },
      };
}

export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export const cssSize = (v: number | string | undefined, d: string) =>
  v === undefined ? d : typeof v === "number" ? `${v}px` : v;
