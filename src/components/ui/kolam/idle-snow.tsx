"use client";

import { useEffect, useImperativeHandle, useRef, useSyncExternalStore, type Ref } from "react";
import { createPortal } from "react-dom";

// --- Snow engine: canvas 2D, no framework ---

export interface IdleSnowOptions {
  /** "auto" snows when the person is away, "on" always snows, "off" never. */
  mode?: "auto" | "on" | "off";
  /** "smooth" is solid, grainy snow. "dots" is a dot grid, loose and light on top, tight and dark below. */
  texture?: "smooth" | "dots";
  /** Space between dots in px, for the "dots" texture. */
  dotGap?: number;
  /** Seconds without input before it starts. */
  idleAfter?: number;
  /** Seconds of snowfall until the drifts are full. */
  fillTime?: number;
  /** Deepest the drift along the bottom of the window gets, in px.
   *  Defaults to none for "smooth" and 140 for "dots". */
  depth?: number;
  /** Deepest the snow on each marked element gets, in px. */
  capDepth?: number;
  /** Elements that collect snow on their top edge. */
  surfaces?: string;
  /** Falling flakes, relative to normal. */
  density?: number;
  /** Sideways drift in px per second. Negative blows left. */
  wind?: number;
  /** Cursor size when brushing snow away, in px. 0 = can't be brushed. */
  brush?: number;
  /** Seconds for leftover snow to melt after the person returns. 0 = stays until brushed off. */
  melt?: number;
  /** Runs when snow starts (true) and stops (false). */
  onSnowChange?: (snowing: boolean) => void;
}

const snowDefaults = {
  mode: "auto" as "auto" | "on" | "off",
  texture: "smooth" as "smooth" | "dots",
  dotGap: 5,
  idleAfter: 60,
  fillTime: 60,
  capDepth: 22,
  surfaces: "[data-snow]",
  density: 1,
  wind: 6,
  brush: 24,
  melt: 0,
};

export interface IdleSnowHandle {
  /** Pile up as if this many seconds of snow had fallen. Defaults to full. */
  fill(seconds?: number): void;
  /** Remove all snow at once. */
  clear(): void;
}

interface Pile {
  el: Element | null; // null = bottom of the window
  x: number;
  y: number;
  width: number;
  bottom: number; // lower edge of the element
  shown: boolean;
  seed: number; // fixes the drift's shape, so changing depth only scales it
  h: Float32Array; // snow height per column
  cap: Float32Array; // most each column can hold
  base: Float32Array; // drop below the top edge, for rounded corners
}
interface Flake { x: number; y: number; r: number; v: number; sway: number; phase: number; alpha: number; turn: number }
interface Puff { x: number; y: number; vx: number; vy: number; r: number; life: number }

const COL = 3; // px per column
const MAX_PILES = 60;

function createSnow(canvas: HTMLCanvasElement, options: IdleSnowOptions) {
  const ctx = canvas.getContext("2d")!;
  const merge = (o: IdleSnowOptions) => {
    const set = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as IdleSnowOptions;
    return { ...snowDefaults, depth: set.texture === "dots" ? 140 : 0, ...set };
  };
  let opts = merge(options);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let W = 0;
  let H = 0;
  let snowing = false;
  let raf = 0;
  let last = 0;
  let timer = 0;
  let lastActive = performance.now();
  let hiddenAt = 0;
  let stoppedAt = 0;
  let scanAt = 0;
  let strength = 0; // eases flakes in and out
  let time = 0;
  let busyUntil = 0; // redraw until then even if no snow is falling
  let grain: { dark: boolean; pattern: CanvasPattern } | null = null;
  let dark = false;
  let piles: Pile[] = [];
  let flakes: Flake[] = [];
  let puffs: Puff[] = [];
  let hand: { x: number; y: number } | null = null;

  // ---- Surfaces ----

  /** How far the snow starts in from the side: almost nothing, more on very round corners. */
  const capInset = (radius: number) => Math.max(0, radius - 8) * 0.4;

  function makePile(el: Element | null, width: number, radius: number, old?: Pile): Pile {
    const n = Math.max(2, Math.round(width / COL) + 1);
    const cap = new Float32Array(n);
    const base = new Float32Array(n);
    const h = new Float32Array(n);
    const seed = old?.seed ?? Math.random() * 100;
    // Hills get wider as they get taller, so slopes stay gentle.
    const hill = Math.max(60, width / 11, opts.depth * 0.9);
    const inset = capInset(radius);
    const most = el ? Math.min(opts.capDepth, width * 0.16) : opts.depth;
    for (let i = 0; i < n; i++) {
      const x = i * COL;
      const edge = Math.min(x, width - x);
      if (el) {
        // Nearly level, with round shoulders at both ends.
        const lumps = 0.88 + 0.08 * Math.sin(x / 38 + seed) + 0.04 * Math.sin(x / 17 + seed * 2.3);
        const end = 1 - Math.min(1, Math.max(0, edge) / (most * 0.6 + 1));
        cap[i] = most * lumps * Math.sqrt(1 - end * end);
        // Follow the element's rounded corner.
        const e = Math.min(radius, inset + Math.max(0, edge));
        base[i] = radius - Math.sqrt(Math.max(0, radius * radius - (radius - e) ** 2));
      } else {
        // Deeper towards the sides, like snow blown into corners.
        const lumps = 0.72 + 0.16 * Math.sin(x / hill + seed) + 0.12 * Math.sin(x / (hill * 0.47) + seed * 2.3);
        cap[i] = most * lumps * (0.55 + 0.45 * Math.abs((2 * x) / width - 1) ** 1.7);
      }
      if (old) h[i] = Math.min(cap[i], old.h[Math.round((i / (n - 1)) * (old.h.length - 1))]);
    }
    return { el, x: 0, y: 0, width, bottom: 0, shown: true, seed, h, cap, base };
  }

  /** Find marked elements and hide snow on any that something else covers. */
  function scan() {
    const before = new Map(piles.map((p) => [p.el, p]));
    const next: Pile[] = [];
    const keep = (el: Element | null, width: number, radius: number) => {
      const old = before.get(el);
      const p = old && Math.abs(old.width - width) < 1 ? old : makePile(el, width, radius, old);
      next.push(p);
      return p;
    };
    if (opts.depth > 0) keep(null, W, 0);
    if (opts.capDepth > 0) {
      for (const el of Array.from(document.querySelectorAll(opts.surfaces)).slice(0, MAX_PILES)) {
        const r = el.getBoundingClientRect();
        if (r.width < 12 || !r.height) continue;
        const style = getComputedStyle(el);
        const radius = Math.min(parseFloat(style.borderTopLeftRadius) || 0, r.height / 2, r.width / 2);
        const p = keep(el, r.width - capInset(radius) * 2, radius);
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(4, r.height / 2));
        p.shown = !hit || el.contains(hit) || hit.contains(el);
      }
    }
    piles = next;
    place();

    // White snow needs a blue edge to show on a light page.
    let bg = [255, 255, 255, 0];
    for (const el of [document.body, document.documentElement]) {
      bg = toRgb(getComputedStyle(el).backgroundColor);
      if (bg[3] > 0) break;
    }
    dark = bg[3] > 0
      ? bg[0] * 0.3 + bg[1] * 0.59 + bg[2] * 0.11 < 128
      : getComputedStyle(document.documentElement).colorScheme === "dark";
  }

  const probe = document.createElement("canvas");
  probe.width = probe.height = 1;
  const probeCtx = probe.getContext("2d", { willReadFrequently: true })!;
  function toRgb(color: string): number[] {
    probeCtx.clearRect(0, 0, 1, 1);
    probeCtx.fillStyle = color;
    probeCtx.fillRect(0, 0, 1, 1);
    return Array.from(probeCtx.getImageData(0, 0, 1, 1).data);
  }

  /** Follow the elements. Returns true if anything moved. */
  function place() {
    let moved = false;
    for (const p of piles) {
      const r = p.el?.getBoundingClientRect();
      const x = r ? r.left + (r.width - p.width) / 2 : 0;
      const y = r ? r.top : H;
      if (x !== p.x || y !== p.y) moved = true;
      p.x = x;
      p.y = y;
      p.bottom = r ? r.bottom : H;
    }
    return moved;
  }

  // ---- Snow on the ground ----

  function grow(dt: number) {
    for (const p of piles) {
      const { h, cap } = p;
      for (let i = 0; i < h.length; i++) {
        // Broad, slow variation only. Neighbours must grow at nearly the same speed or the top turns jagged.
        const uneven = 0.9 + 0.15 * Math.sin((i * COL) / 170 + p.seed);
        h[i] = Math.min(cap[i], h[i] + ((cap[i] * uneven) / Math.max(1, opts.fillTime)) * dt);
      }
    }
  }

  /** Steep edges slide down until they are gentle, and small bumps even out. */
  function slump(p: Pile) {
    const { h, cap } = p;
    const steep = p.el ? 2.2 : 2.8;
    for (let i = 1; i < h.length; i++) {
      const diff = h[i] - h[i - 1];
      const slide = Math.abs(diff) * 0.03 + Math.max(0, Math.abs(diff) - steep) * 0.18;
      if (slide < 0.002) continue;
      const [from, to] = diff > 0 ? [i, i - 1] : [i - 1, i];
      h[from] -= slide;
      h[to] = Math.min(cap[to], h[to] + slide);
    }
  }

  function brushAt(x: number, y: number, vx: number, vy: number) {
    const R = opts.brush;
    for (const p of piles) {
      if (!p.shown || x < p.x - R * 1.6 || x > p.x + p.width + R * 1.6) continue;
      const from = Math.max(0, Math.ceil((x - R * 1.6 - p.x) / COL));
      const to = Math.min(p.h.length - 1, Math.floor((x + R * 1.6 - p.x) / COL));
      for (let i = from; i <= to; i++) {
        const h = p.h[i];
        if (h < 0.5) continue;
        const cx = p.x + i * COL;
        const ground = p.y + p.base[i];
        if (y < ground - h - R * 0.4 || y > ground + R * 0.6) continue;
        // A notch with soft shoulders that leaves a thin film on the surface.
        const t = Math.min(1, Math.max(0, (Math.abs(cx - x) / R - 0.4) / 1.2));
        const under = Math.max(0, ground - y - R * 0.5);
        const left = Math.min(h, Math.max(1.4, under + t * t * (3 - 2 * t) * p.cap[i]));
        const gone = h - left;
        if (gone <= 0) continue;
        busyUntil = performance.now() + 2500;
        p.h[i] = left;
        if (puffs.length < 400 && Math.random() < gone * 0.04 + 0.02)
          puffs.push({
            x: cx,
            y: ground - left - Math.random() * gone,
            vx: vx * (0.2 + Math.random() * 0.4) + (Math.random() - 0.5) * 70,
            vy: vy * 0.1 - 10 - Math.random() * 60,
            r: 0.8 + Math.random() * 2.2,
            life: 1,
          });
      }
    }
  }

  // ---- Falling snow ----

  function spawn(f: Partial<Flake>, top: boolean): Flake {
    const near = Math.random() ** 1.6; // most flakes are far away
    f.r = 0.7 + near * 1.2;
    f.v = 36 + near * 40;
    f.alpha = 0.45 + near * 0.45;
    f.sway = 3 + Math.random() * 9;
    f.phase = Math.random() * 6.3;
    f.turn = (Math.random() - 0.5) * 5;
    f.x = Math.random() * (W + 80) - 40;
    f.y = top ? -8 - Math.random() * 30 : Math.random() * H;
    return f as Flake;
  }

  function moveFlakes(dt: number) {
    const want = snowing ? Math.min(400, ((W * H) / 15000) * opts.density) : 0;
    // Start with a full sky that fades in, already moving.
    while (flakes.length < want) flakes.push(spawn({}, false));
    if (flakes.length > want && snowing) flakes.length = Math.ceil(want);
    strength += ((snowing ? 1 : 0) - strength) * (1 - Math.exp(-dt * (snowing ? 0.7 : 1.6)));
    if (!snowing && strength < 0.02) flakes = [];
    for (const f of flakes) {
      const y0 = f.y;
      f.y += f.v * dt;
      f.x += (opts.wind * (f.v / 60) + Math.cos(time * 0.9 + f.phase) * f.sway) * dt;
      if (f.x > W + 40) f.x -= W + 80;
      else if (f.x < -40) f.x += W + 80;
      let landed = f.y > H + 6;
      for (const p of piles) {
        if (!p.shown || f.x < p.x || f.x > p.x + p.width) continue;
        const i = Math.min(p.h.length - 1, Math.round((f.x - p.x) / COL));
        const top = p.y + p.base[i] - p.h[i];
        if (y0 <= top && f.y >= top) {
          for (let k = Math.max(0, i - 3); k <= Math.min(p.h.length - 1, i + 3); k++)
            p.h[k] = Math.min(p.cap[k], p.h[k] + f.r * 0.06 * (1 - Math.abs(k - i) / 4));
          landed = true;
          break;
        }
      }
      if (landed) spawn(f, true);
    }
  }

  // ---- Drawing ----

  /** Off-white paper with patches of fine speckle. */
  function paper() {
    if (grain?.dark === dark) return grain.pattern;
    const S = 256;
    const tile = document.createElement("canvas");
    tile.width = tile.height = S;
    const g = tile.getContext("2d")!;
    g.fillStyle = dark ? "#eaeae8" : "#e6eaee";
    g.fillRect(0, 0, S, S);
    g.fillStyle = dark ? "#dadada" : "#d3dae2";
    const turn = (Math.PI * 2) / S;
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const patch = 0.5 + 0.5 * Math.sin(x * turn * 2 + Math.sin(y * turn * 3)) * Math.cos(y * turn + x * turn);
        if (Math.random() < patch * 0.55) g.fillRect(x, y, 1, 1);
      }
    grain = { dark, pattern: ctx.createPattern(tile, "repeat")! };
    return grain.pattern;
  }

  function drawPile(p: Pile) {
    let top = 0;
    for (const v of p.h) if (v > top) top = v;
    if (top < 0.4 || !p.shown || p.y < -8 || p.y - top > H) return;
    const { h, base } = p;
    const n = h.length;
    const X = (i: number) => Math.min(i * COL, p.width);
    const Y = (i: number) => base[i] - h[i];
    // The underside waves over the element's edge instead of sitting on a ruled line.
    const under = (i: number) =>
      base[i] + (p.el ? Math.min(h[i] * 0.3, 3.4 + 1.6 * Math.sin((i * COL) / 41 + p.seed) + Math.sin((i * COL) / 19 + p.seed * 3)) : 2);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.beginPath();
    ctx.moveTo(X(0), Y(0));
    for (let i = 1; i < n - 1; i++) ctx.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
    ctx.lineTo(X(n - 1), Y(n - 1));
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(X(i), under(i));
    ctx.closePath();
    const pattern = paper();
    const fine = 1 / Math.min(window.devicePixelRatio || 1, 2); // one speck = one screen pixel
    pattern.setTransform(new DOMMatrix([fine, 0, 0, fine, 0, 0]));
    ctx.fillStyle = pattern;
    ctx.fill();
    if (!dark) {
      ctx.strokeStyle = "rgba(110,130,155,.4)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Flakes pass behind marked elements, and fade at the top and bottom of the window. */
  function flakeAlpha(f: Flake) {
    for (const p of piles) if (p.el && p.shown && f.x > p.x && f.x < p.x + p.width && f.y > p.y && f.y < p.bottom) return 0;
    const low = opts.depth > 0 ? 1 : Math.min(1, (H - f.y) / (H * 0.18));
    return Math.max(0, f.alpha * strength * Math.min(1, f.y / 60) * low);
  }

  /** A small uneven fleck, not a perfect circle. */
  function fleck(x: number, y: number, size: number, angle: number) {
    ctx.beginPath();
    ctx.ellipse(x, y, size * 1.25, size * 0.75, angle, 0, 6.3);
    ctx.ellipse(x + Math.cos(angle + 1) * size * 0.7, y + Math.sin(angle + 1) * size * 0.7, size * 0.7, size * 0.55, angle, 0, 6.3);
    ctx.fill();
  }

  /** Same drift as dots: loose and light at the surface, packed tight and dark below. */
  function dotPile(p: Pile, shades: Path2D[]) {
    let top = 0;
    for (const v of p.h) if (v > top) top = v;
    if (top < 1 || !p.shown || p.y < -4 || p.y - top > H) return;
    const gap = Math.max(3, opts.dotGap);
    const cols = Math.floor(p.width / gap);
    const pad = (p.width - (cols - 1) * gap) / 2;
    // A fixed random value per dot keeps the pattern from flickering.
    const rand = (c: number, row: number) => {
      const n = Math.sin(c * 12.9898 + row * 78.233) * 43758.5453;
      return n - Math.floor(n);
    };
    // Even passes are the main grid, odd ones fill the gaps between its dots.
    for (let pass = 0; pass < 2; pass++) {
      for (let c = 0; c < cols - pass; c++) {
        const x = pad + (c + pass / 2) * gap;
        const i = Math.min(p.h.length - 1, Math.round(x / COL));
        const h = p.h[i];
        const ground = p.y + p.base[i];
        for (let row = 0; ; row++) {
          const up = (row + 0.5 + pass / 2) * gap;
          if (up >= h) break;
          const packed = Math.min(1, (h - up) / Math.min(h, 110)); // 0 surface, 1 bottom
          const n = rand(c + pass * 0.37, row);
          // The main grid is always whole, so no dot is left hanging above a gap.
          if (pass && n > (packed - 0.42) * 2.4) continue;
          const d = 1.2 + packed * 0.9;
          const shade = Math.min(shades.length - 1, Math.floor((packed + (n - 0.5) * 0.12) * shades.length));
          shades[Math.max(0, shade)].rect(p.x + x - d / 2, ground - up - d / 2, d, d);
        }
      }
    }
  }

  function drawDots() {
    const gap = Math.max(3, opts.dotGap);
    const shades = Array.from({ length: 7 }, () => new Path2D());
    for (const p of piles) dotPile(p, shades);
    const [light, deep] = dark ? [238, 84] : [186, 44];
    shades.forEach((path, i) => {
      const v = Math.round(light + ((deep - light) * i) / (shades.length - 1));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fill(path);
    });
    ctx.fillStyle = dark ? "rgba(255,255,255,.6)" : "rgba(0,0,0,.36)";
    // Flakes and loose snow step from one grid point to the next.
    const at = (x: number, y: number, d: number) =>
      ctx.fillRect(Math.round(x / gap) * gap - d / 2, H - (Math.round((H - y) / gap - 0.5) + 0.5) * gap - d / 2, d, d);
    for (const f of flakes) {
      ctx.globalAlpha = flakeAlpha(f);
      at(f.x, f.y, f.r > 1.2 ? 1.75 : 1);
    }
    for (const q of puffs) {
      ctx.globalAlpha = Math.min(1, q.life * 1.6);
      at(q.x, q.y, q.r > 1.6 ? 1.75 : 1);
    }
    ctx.globalAlpha = 1;
  }

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (opts.texture === "dots") return drawDots();
    ctx.fillStyle = dark ? "#eaeae8" : "#8d9bab";
    for (const f of flakes) {
      ctx.globalAlpha = flakeAlpha(f);
      if (ctx.globalAlpha > 0.02) fleck(f.x, f.y, f.r, f.phase + time * f.turn);
    }
    ctx.globalAlpha = 1;
    for (const p of piles) drawPile(p);
    ctx.fillStyle = dark ? "#eaeae8" : "#b9c4d0";
    for (const q of puffs) {
      ctx.globalAlpha = Math.min(1, q.life * 1.6);
      fleck(q.x, q.y, q.r * 0.8, q.vx);
    }
    ctx.globalAlpha = 1;
  }

  function frame(t: number) {
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    time += dt;
    if (t - scanAt > 500) {
      scanAt = t;
      scan();
      busyUntil = Math.max(busyUntil, t + 1);
    }
    const moved = place();
    let changing = snowing || t < busyUntil || moved;
    if (snowing) grow(dt);
    else {
      const melting = opts.melt > 0 && t - stoppedAt > 4000;
      for (const p of piles)
        for (let i = 0; i < p.h.length; i++) {
          if (p.h[i] <= 0) continue;
          // The thin film left by a brush always dries up.
          const loss = melting ? (p.cap[i] + 1) / opts.melt : p.h[i] < 1.6 && p.cap[i] > 3 ? 0.7 : 0;
          if (loss) changing = true;
          p.h[i] = Math.max(0, p.h[i] - loss * dt);
        }
    }
    if (changing) piles.forEach(slump);
    moveFlakes(dt);
    for (const q of puffs) {
      q.vy += 420 * dt;
      q.vx *= 1 - 1.5 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.life -= dt * 1.9;
    }
    puffs = puffs.filter((q) => q.life > 0 && q.y < H + 5);
    if (changing || flakes.length || puffs.length) draw(); // settled snow costs almost nothing
    const left = snowing || flakes.length || puffs.length || piles.some((p) => p.h.some((v) => v > 0.4));
    if (!left) draw();
    raf = left ? requestAnimationFrame(frame) : 0; // costs nothing when there is no snow
  }

  function run() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  // ---- Away and back ----

  function setSnowing(on: boolean) {
    if (on === snowing) return;
    snowing = on;
    if (on) {
      scan();
      run();
    } else {
      stoppedAt = performance.now();
      busyUntil = stoppedAt + 2500;
    }
    opts.onSnowChange?.(on);
  }

  function watch() {
    clearTimeout(timer);
    if (reduced.matches || opts.mode === "off") {
      setSnowing(false);
      clear();
      return;
    }
    if (opts.mode === "on") return setSnowing(true);
    const wait = opts.idleAfter * 1000 - (performance.now() - lastActive);
    if (wait <= 0) return setSnowing(true);
    setSnowing(false);
    timer = window.setTimeout(watch, wait + 20);
  }

  function active() {
    lastActive = performance.now();
    if (snowing && opts.mode === "auto") watch();
  }

  function onMove(e: PointerEvent) {
    // Browsers also send moves when the page shifts under a still cursor.
    if (hand && hand.x === e.clientX && hand.y === e.clientY) return;
    active();
    const from = hand ?? { x: e.clientX, y: e.clientY };
    hand = { x: e.clientX, y: e.clientY };
    if (!raf || opts.brush <= 0) return;
    const dx = hand.x - from.x;
    const dy = hand.y - from.y;
    const steps = Math.min(60, Math.ceil(Math.hypot(dx, dy) / (opts.brush * 0.4)) || 1);
    for (let i = 1; i <= steps; i++) brushAt(from.x + (dx * i) / steps, from.y + (dy * i) / steps, dx * 14, dy * 14);
  }
  function onDown(e: PointerEvent) {
    if (e.pointerType === "touch") hand = null; // don't sweep from the last touch
    onMove(e);
    active();
  }

  // Tabs stop drawing in the background, so add what would have fallen.
  function onVisibility() {
    if (document.hidden) {
      hiddenAt = performance.now();
      return;
    }
    const start = opts.mode === "on" ? hiddenAt : Math.max(hiddenAt, lastActive + opts.idleAfter * 1000);
    const missed = (performance.now() - start) / 1000;
    if (missed > 0 && opts.mode !== "off" && !reduced.matches) fill(missed);
    active();
    watch();
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = document.documentElement.clientWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    if (raf) {
      scan();
      draw();
    }
  }

  function fill(seconds = opts.fillTime * 2) {
    if (reduced.matches || opts.mode === "off") return;
    scan();
    grow(seconds);
    for (let i = 0; i < 40; i++) piles.forEach(slump);
    stoppedAt = performance.now();
    busyUntil = stoppedAt + 2500;
    run();
  }
  function clear() {
    for (const p of piles) p.h.fill(0);
    if (!snowing) flakes = [];
    puffs = [];
    draw();
  }

  const quiet = { passive: true, capture: true } as const;
  window.addEventListener("pointermove", onMove, quiet);
  window.addEventListener("pointerdown", onDown, quiet);
  for (const e of ["keydown", "wheel", "touchmove"]) window.addEventListener(e, active, quiet);
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", onVisibility);
  reduced.addEventListener("change", watch);
  resize();
  watch();

  return {
    fill,
    clear,
    update(next: IdleSnowOptions) {
      const before = opts;
      opts = merge(next);
      if (opts.depth !== before.depth || opts.capDepth !== before.capDepth) {
        piles = piles.map((p) => ({ ...p, width: -1 })); // rebuild at the new depth, keeping the snow
        if (raf) scan();
      }
      watch();
      if (raf) draw();
    },
    destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener("pointermove", onMove, quiet);
      window.removeEventListener("pointerdown", onDown, quiet);
      for (const e of ["keydown", "wheel", "touchmove"]) window.removeEventListener(e, active, quiet);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", watch);
    },
  };
}

// --- React component ---

export interface IdleSnowProps extends IdleSnowOptions {
  ref?: Ref<IdleSnowHandle>;
  /** Layer order. Keep it under your dialogs and toasts. */
  zIndex?: number;
}

const never = () => () => {};

/** Put one near the root of the app, and add `data-snow` to anything that should collect snow. */
export function IdleSnow({ ref, zIndex = 40, ...options }: IdleSnowProps) {
  const mounted = useSyncExternalStore(never, () => true, () => false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const snow = useRef<ReturnType<typeof createSnow> | null>(null);
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    if (!mounted || !canvas.current) return;
    const s = createSnow(canvas.current, {
      ...latest.current,
      onSnowChange: (on) => latest.current.onSnowChange?.(on),
    });
    snow.current = s;
    return () => {
      s.destroy();
      snow.current = null;
    };
  }, [mounted]);

  const key = JSON.stringify(options);
  useEffect(() => {
    snow.current?.update({ ...latest.current, onSnowChange: (on) => latest.current.onSnowChange?.(on) });
  }, [key]);

  useImperativeHandle(ref, () => ({
    fill: (seconds) => snow.current?.fill(seconds),
    clear: () => snow.current?.clear(),
  }), []);

  if (!mounted) return null;
  return createPortal(
    <canvas ref={canvas} aria-hidden="true" style={{ position: "fixed", top: 0, left: 0, pointerEvents: "none", zIndex }} />,
    document.body,
  );
}
