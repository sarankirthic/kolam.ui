import type { Camera, Object3D, Vector3 as V3 } from "three";
import { Vector3 } from "three";

export interface MarkerTarget {
  el: HTMLElement;
  local: V3;
}
export interface CalloutTarget {
  id: string;
  el: HTMLElement;
  /** Marker anchor in globe space, or null for side-anchored cards. */
  local: V3 | null;
  offset: [number, number];
  depth: number;
  /** Eased visibility 0..1 (kept between frames). */
  vis?: number;
}

/** Which marker-pinned card is currently "in front" (kept between frames for hysteresis). */
export interface FrontState {
  id: string | null;
}

const FRONT_MIN = 0.45; // a card's marker must face at least this much toward the viewer
const SWITCH_MARGIN = 0.06; // a new card must face this much more than the current one to take over

const w = new Vector3(),
  n = new Vector3(),
  c = new Vector3(),
  cam = new Vector3();

function project(local: V3, globe: Object3D, camera: Camera, W: number, H: number) {
  w.copy(local).applyMatrix4(globe.matrixWorld);
  globe.getWorldPosition(c);
  n.copy(w).sub(c).normalize();
  const facing = n.dot(cam.copy(camera.position).sub(w).normalize());
  w.project(camera);
  return { x: (w.x * 0.5 + 0.5) * W, y: (-w.y * 0.5 + 0.5) * H, facing };
}

/**
 * Writes marker and callout transforms straight to the DOM each frame.
 * `shiftX/Y` is the callout parallax drift in px (pointer × parallaxShift).
 */
export function updateOverlays(
  markers: Iterable<MarkerTarget>,
  callouts: Iterable<CalloutTarget>,
  globe: Object3D,
  camera: Camera,
  W: number,
  H: number,
  shiftX: number,
  shiftY: number,
  fade: number,
  opts: { mode: "front" | "all"; front: FrontState; dt: number } = { mode: "all", front: { id: null }, dt: 1 / 60 },
) {
  for (const m of markers) {
    const p = project(m.local, globe, camera, W, H);
    const vis = Math.min(1, Math.max(0, (p.facing - 0.05) / 0.25)) * fade;
    const s = m.el.style;
    s.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(0.75 + 0.25 * vis).toFixed(3)})`;
    s.opacity = vis.toFixed(3);
    s.visibility = vis < 0.01 ? "hidden" : "visible";
    s.zIndex = String(100 + Math.round(p.facing * 100));
  }

  const list = [...callouts];
  const proj = new Map<string, ReturnType<typeof project>>();
  for (const co of list) if (co.local) proj.set(co.id, project(co.local, globe, camera, W, H));

  // pick the front card: the pinned card whose marker faces the viewer most, with hysteresis
  if (opts.mode === "front") {
    let best: string | null = null,
      bestF = -Infinity;
    for (const [id, p] of proj)
      if (p.facing > bestF) {
        best = id;
        bestF = p.facing;
      }
    const cur = opts.front.id ? proj.get(opts.front.id) : undefined;
    if (!cur || cur.facing < FRONT_MIN) opts.front.id = bestF >= FRONT_MIN ? best : null;
    else if (best && best !== opts.front.id && bestF > cur.facing + SWITCH_MARGIN) opts.front.id = best;
  }

  const k = 1 - Math.exp(-opts.dt * 7); // ≈0.4 s fade
  for (const co of list) {
    const dx = shiftX * co.depth,
      dy = shiftY * co.depth;
    const s = co.el.style;
    if (co.local) {
      const p = proj.get(co.id)!;
      const target =
        opts.mode === "front" ? (opts.front.id === co.id ? 1 : 0) : Math.min(1, Math.max(0, (p.facing - 0.15) / 0.25));
      co.vis = (co.vis ?? 0) + (target - (co.vis ?? 0)) * k;
      const v = co.vis * fade;
      const slide = (1 - co.vis) * 12; // slides up into place as it fades in, down as it leaves
      s.transform = `translate3d(${(p.x + co.offset[0] + dx).toFixed(1)}px, ${(p.y + co.offset[1] + dy + slide).toFixed(1)}px, 0)`;
      s.opacity = v.toFixed(3);
      s.visibility = v < 0.01 ? "hidden" : "visible";
    } else {
      s.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      s.opacity = fade.toFixed(3);
    }
  }
}
