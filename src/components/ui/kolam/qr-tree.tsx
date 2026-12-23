"use client";
import { type ReactNode, type Ref, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { TbCube, TbLeaf, TbLink, TbQrcode, TbShare2, TbSnowflake, TbSun, TbFlower, TbX } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { encodeQR, QRCode } from "@/components/ui/kolam/qr-code";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type Season = "spring" | "summer" | "autumn" | "winter";
type Look = {
  leaves: string[];
  ground: string[];
  hedge: string;
  pot: string;
  bits: string[];
  falling: string;
  ink: string;
};
/** `ink` is the color every leaf turns when seen from above, dark enough for a phone to read. */
const looks: Record<Season, Look> = {
  spring: {
    leaves: ["#f3a6c0", "#ec86aa", "#f8c4d5", "#dd6d97"],
    ground: ["#8fbf6a", "#a7cf7f"],
    hedge: "#6da24f",
    pot: "#c96b4b",
    bits: ["#fff3f7", "#ffe08a"],
    falling: "#f3a6c0",
    ink: "#5b1236",
  },
  summer: {
    leaves: ["#3f9a4a", "#2f8140", "#58b056", "#267038"],
    ground: ["#79b957", "#5fa548"],
    hedge: "#3b8a45",
    pot: "#d2643c",
    bits: ["#ff8a2b", "#ffc531"],
    falling: "#8ed06b",
    ink: "#103d1c",
  },
  autumn: {
    leaves: ["#e0762a", "#c9501f", "#efa336", "#a93b1c"],
    ground: ["#c99a4b", "#b5793a"],
    hedge: "#a8632b",
    pot: "#7d3a22",
    bits: ["#ffd65c", "#f7b03c"],
    falling: "#e0762a",
    ink: "#561c08",
  },
  winter: {
    leaves: ["#2a6e5c", "#1f5c4d", "#3a8570", "#dcebf0"],
    ground: ["#a9c7d3", "#bfd7e0"],
    hedge: "#3a7a6b",
    pot: "#a83e3e",
    bits: ["#ffd76a", "#ff8f6b", "#8fd0ff"],
    falling: "#ffffff",
    ink: "#0d3732",
  },
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/* ---- Growing the tree ---- */

/** What each block is, so the shader knows how it behaves from above. */
const CODE = 0,
  EXTRA = 1,
  PLATE = 2,
  FALLING = 3;

function grow(value: string, season: Season) {
  const m = encodeQR(value),
    n = m.length,
    mid = (n - 1) / 2,
    look = looks[season];
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const any = <T,>(list: T[]) => list[Math.floor(random() * list.length)];
  const out: number[] = [];
  const add = (x: number, y: number, z: number, w: number, h: number, color: string, kind: number, light = 1) =>
    out.push(x, y, z, w, h, ...rgb(color).map((c) => c * light), kind, random());

  const wide = n * 0.43,
    top = n * 0.94;
  // Is this point in the leaves? A bumpy crown for three seasons, a tiered fir for winter.
  const leafy = (x: number, y: number, z: number) => {
    const r = Math.hypot(x, z),
      turn = Math.atan2(z, x);
    if (season === "winter") {
      const up = (y - n * 0.15) / (top - n * 0.15);
      if (up < 0 || up > 1) return false;
      const tier = (up * 4) % 1;
      return r <= wide * (1 - up) * (1.1 - tier * 0.34) + 0.7;
    }
    const bump = 1 + 0.07 * Math.sin(turn * 3 + y * 0.35) + 0.05 * Math.sin(turn * 7 - y * 0.6);
    return (r / (wide * bump)) ** 2 + ((y - n * 0.6) / (n * 0.34 * bump)) ** 2 <= 1;
  };
  const eye = (x: number, y: number) => {
    for (const [cx, cy] of [
      [3, 3],
      [n - 4, 3],
      [3, n - 4],
    ])
      if (Math.abs(x - cx) < 4 && Math.abs(y - cy) < 4) return Math.max(Math.abs(x - cx), Math.abs(y - cy));
    return -1;
  };

  add(0, -0.5, 0, n + 8, 1, "#f6f4ee", PLATE);
  const surface: number[][] = [];
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++) {
      if (!m[row][col]) continue;
      const x = col - mid,
        z = row - mid,
        corner = eye(col, row);
      if (corner >= 0) {
        // The three corner eyes are clipped hedges around a planter.
        if (corner === 3) add(x, 0.75, z, 1, 1.5, look.hedge, CODE, 0.92 + random() * 0.16);
        else add(x, 1.1, z, 1, 2.2 + (corner ? 0 : 0.8), corner ? look.pot : any(look.leaves), CODE, corner ? 1 : 1.05);
        continue;
      }
      let leaves = 0;
      for (let y = Math.floor(n * 0.12); y <= top + 1; y++) {
        if (!leafy(x, y, z)) continue;
        // Only the outer shell is ever seen.
        const shell =
          !leafy(x + 2, y, z) ||
          !leafy(x - 2, y, z) ||
          !leafy(x, y + 2, z) ||
          !leafy(x, y - 2, z) ||
          !leafy(x, y, z + 2) ||
          !leafy(x, y, z - 2);
        if (!shell) continue;
        leaves++;
        add(x, y + 0.5, z, 1, 1, any(look.leaves), CODE, 0.78 + 0.26 * (y / top) + random() * 0.06);
        if (random() < 0.05) surface.push([x, y + 0.5, z]);
      }
      if (!leaves) add(x, 0.25, z, 1, 0.5 + random() * 0.5, any(look.ground), CODE);
    }
  // Trunk, fruit or lights, and whatever is falling. All of it hides when seen from above.
  const thick = Math.max(1.3, n * 0.05);
  for (let y = 0; y < n * 0.62; y++) {
    const r = thick * (y < 2 ? 1.35 : 1);
    for (let x = -Math.ceil(r); x <= r; x++)
      for (let z = -Math.ceil(r); z <= r; z++)
        if (Math.hypot(x, z) <= r) add(x, y + 0.5, z, 1, 1, "#7a4d30", EXTRA, 0.8 + random() * 0.3);
  }
  for (const [x, y, z] of surface) {
    const r = Math.hypot(x, z) || 1;
    add(x + (x / r) * 0.65, y, z + (z / r) * 0.65, 0.62, 0.62, any(look.bits), EXTRA, 1.15);
  }
  if (season === "winter") add(0, top + 1.6, 0, 1.7, 1.7, "#ffd34d", EXTRA, 1.2);
  const floating = season === "winter" ? 90 : 36;
  for (let i = 0; i < floating; i++)
    add(
      (random() - 0.5) * (n + 4),
      random() * n,
      (random() - 0.5) * (n + 4),
      0.45,
      season === "winter" ? 0.45 : 0.16,
      look.falling,
      FALLING,
    );
  return { data: new Float32Array(out), n, ink: rgb(look.ink), shade: season === "winter" ? wide * 0.95 : wide };
}

/* ---- Drawing it ---- */

const VERT = `#version 300 es
in vec3 corner; in vec3 face; in vec3 at; in vec2 size; in vec3 tint; in float kind; in float seed;
uniform vec2 turn; uniform vec2 fit; uniform float n, above, time, born, still; uniform vec3 ink;
out vec3 color; out vec2 ground; flat out float plate;
void main() {
  bool code = kind < .5, plated = kind > 1.5 && kind < 2.5, falling = kind > 2.5;
  vec3 p = at; float hide = 1. - above;
  if (falling) {
    p.y = mod(at.y - time * (1.2 + seed * 1.4), n);
    p.x += sin(time * .8 + seed * 40.) * 1.4; p.z += cos(time * .6 + seed * 30.) * 1.2;
  }
  // Blocks appear from the ground up.
  float wait = p.y / n * .55 + seed * .15, e = clamp((born - (plated ? 0. : wait)) / .3, 0., 1.);
  float s = 1. - pow(1. - e, 3.);
  vec3 box = vec3(size.x, size.y, size.x) * s;
  if (code) box.xz *= mix(.94, 1.01, above); else if (!plated) box *= hide;
  p += corner * box;
  // A light breeze, strongest at the top, gone when seen from above.
  if (!plated && !falling) p.xz += vec2(sin(time * .9 + at.y * .12), cos(time * .7 + at.y * .1)) * pow(max(at.y, 0.) / n, 2.) * .5 * hide * still;
  float a = cos(turn.x), b = sin(turn.x), c = cos(turn.y), d = sin(turn.y);
  vec3 q = vec3(a * p.x + b * p.z, p.y - n * .36 * hide, a * p.z - b * p.x);
  gl_Position = vec4(q.x * fit.x, (c * q.y - d * q.z) * fit.y, -(d * q.y + c * q.z) / (n * 4.), 1.);
  vec3 f = vec3(a * face.x + b * face.z, face.y, a * face.z - b * face.x);
  float lit = .7 + .32 * max(f.y, 0.) + .2 * dot(f, vec3(.55, 0., .5));
  color = mix(tint * lit, code ? ink : tint, code || plated ? above : 0.);
  ground = p.xz; plate = plated && face.y > .5 ? 1. : 0.;
}`;
const FRAG = `#version 300 es
precision highp float;
in vec3 color; in vec2 ground; flat in float plate; uniform float above, shade, born; out vec4 o;
void main() {
  float dim = plate * (1. - above) * .24 * smoothstep(shade * 1.15, shade * .2, length(ground)) * clamp(born, 0., 1.);
  o = vec4(color * (1. - dim), 1.);
}`;

function painter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  const cube: number[] = [];
  for (let axis = 0; axis < 3; axis++)
    for (const side of [-0.5, 0.5])
      for (const [u, v] of [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ]) {
        const p = [0, 0, 0],
          f = [0, 0, 0];
        p[axis] = side;
        f[axis] = side * 2;
        p[(axis + 1) % 3] = u;
        p[(axis + 2) % 3] = v;
        cube.push(...p, ...f);
      }
  const attribute = (name: string, count: number, stride: number, offset: number, each: number) => {
    const place = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, count, gl.FLOAT, false, stride * 4, offset * 4);
    gl.vertexAttribDivisor(place, each);
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cube), gl.STATIC_DRAW);
  attribute("corner", 3, 6, 0, 0);
  attribute("face", 3, 6, 3, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  attribute("at", 3, 10, 0, 1);
  attribute("size", 2, 10, 3, 1);
  attribute("tint", 3, 10, 5, 1);
  attribute("kind", 1, 10, 8, 1);
  attribute("seed", 1, 10, 9, 1);
  const set = (name: string) => gl.getUniformLocation(program, name);
  const at = Object.fromEntries(
    ["turn", "fit", "n", "above", "time", "born", "still", "ink", "shade"].map((k) => [k, set(k)]),
  );
  let tree: ReturnType<typeof grow>;
  return {
    plant(next: typeof tree) {
      tree = next;
      gl.bufferData(gl.ARRAY_BUFFER, next.data, gl.DYNAMIC_DRAW);
    },
    draw(yaw: number, pitch: number, above: number, time: number, born: number, moving: boolean) {
      const { width, height } = canvas,
        { n } = tree,
        small = Math.min(width, height);
      // Pulls in so the code fills the frame from above.
      const reach = (n + 8) * (0.72 + (0.52 - 0.72) * above);
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(at.turn, yaw, pitch);
      gl.uniform2f(at.fit, small / width / reach, small / height / reach);
      gl.uniform1f(at.n, n);
      gl.uniform1f(at.above, above);
      gl.uniform1f(at.time, time);
      gl.uniform1f(at.born, born);
      gl.uniform1f(at.still, moving ? 1 : 0);
      gl.uniform1f(at.shade, tree.shade);
      gl.uniform3f(at.ink, tree.ink[0], tree.ink[1], tree.ink[2]);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, tree.data.length / 10);
    },
    end: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

const LEAN = 0.46;
export type QRTreeHandle = { toBlob: () => Promise<Blob | null> };

/**
 * A tree whose leaves sit on the dark squares of a QR code. From the side it is a tree, and from above
 * it is a code that phones can scan. Drag to turn it, or click to switch views.
 */
export function QRTree({
  value,
  season = "summer",
  scan,
  defaultScan = false,
  onScanChange,
  animate = true,
  className,
  ref,
}: {
  value: string;
  season?: Season;
  /** True looks straight down, so the code can be scanned. */
  scan?: boolean;
  defaultScan?: boolean;
  onScanChange?: (scan: boolean) => void;
  /** False draws one still picture. */
  animate?: boolean;
  className?: string;
  ref?: Ref<QRTreeHandle>;
}) {
  const [flat, setFlat] = useControlled(scan, defaultScan, onScanChange);
  const [works, setWorks] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tree = useMemo(() => grow(value || " ", season), [value, season]);
  const state = useRef({
    yaw: 0.6,
    pitch: LEAN,
    above: 0,
    born: 0,
    drag: null as number | null,
    moved: 0,
    speed: 0,
    flat,
    tree,
    fresh: true,
  });
  const paint = useRef<() => void>(() => {});
  const wake = useRef<() => void>(() => {});
  useEffect(() => {
    const s = state.current;
    s.flat = flat;
    if (s.tree !== tree) Object.assign(s, { tree, fresh: true });
    wake.current();
  }, [flat, tree]);

  useEffect(() => {
    const el = canvas.current!,
      brush = painter(el),
      s = state.current;
    if (!brush) return setWorks(false);
    const calm = !animate || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0,
      last = 0,
      time = 0,
      seen = true;
    s.fresh = true;
    paint.current = () => brush.draw(s.yaw, s.pitch, s.above, time, s.born, !calm);
    const step = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      if (s.fresh) {
        brush.plant(s.tree);
        // A new link regrows the tree. While scanning it only refreshes.
        s.born = calm || s.above > 0.5 ? 1.5 : 0;
        s.fresh = false;
      }
      time += dt;
      s.born += dt * 1.15;
      const ease = calm ? 1 : 1 - Math.exp(-dt * 7);
      s.above += ((s.flat ? 1 : 0) - s.above) * ease;
      if (Math.abs(s.above - (s.flat ? 1 : 0)) < 0.001) s.above = s.flat ? 1 : 0;
      s.pitch = LEAN + (Math.PI / 2 - LEAN) * s.above;
      if (s.flat) {
        // Settle square to the frame by the shortest way round.
        const home = Math.round(s.yaw / (Math.PI * 2)) * Math.PI * 2;
        s.yaw += (home - s.yaw) * ease;
        if (s.above === 1) s.yaw = home;
      } else if (s.drag === null && !calm) {
        s.speed += (0.16 - s.speed) * (1 - Math.exp(-dt * 2));
        s.yaw += s.speed * dt;
      }
      paint.current();
      const resting = calm || (s.above === 1 && s.flat && s.born > 1.4);
      if (seen && !resting && !frame) frame = requestAnimationFrame(step);
    };
    const start = () => {
      if (frame || !seen) return;
      last = 0;
      frame = requestAnimationFrame(step);
    };
    wake.current = start;
    const size = new ResizeObserver(() => {
      const scale = Math.min(2, devicePixelRatio);
      el.width = Math.max(1, el.clientWidth * scale);
      el.height = Math.max(1, el.clientHeight * scale);
      start();
    });
    size.observe(el);
    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      start();
    });
    view.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      wake.current = () => {};
    };
  }, [animate]);

  useImperativeHandle(ref, () => ({
    toBlob: () => {
      paint.current();
      return new Promise((done) => canvas.current!.toBlob(done, "image/png"));
    },
  }));

  if (!works) return <QRCode value={value || " "} size={240} className={className} />;
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={`${season[0].toUpperCase() + season.slice(1)} tree that holds a QR code for ${value}`}
      className={cn(
        "aspect-square w-full touch-pan-y",
        flat ? "cursor-pointer" : "cursor-grab active:cursor-grabbing",
        className,
      )}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        Object.assign(state.current, { drag: e.clientX, moved: 0, speed: 0 });
      }}
      onPointerMove={(e) => {
        const s = state.current;
        if (s.drag === null) return;
        const by = e.clientX - s.drag;
        s.drag = e.clientX;
        s.moved += Math.abs(by);
        if (s.flat) return;
        s.yaw += by * 0.009;
        s.speed = by * 0.25;
        wake.current();
      }}
      onPointerUp={() => {
        const s = state.current;
        if (s.drag !== null && s.moved < 5) setFlat(!flat);
        s.drag = null;
      }}
      onPointerCancel={() => {
        state.current.drag = null;
      }}
    />
  );
}

const seasons: { value: Season; label: string; icon: ReactNode }[] = [
  { value: "spring", label: "Spring", icon: <TbFlower /> },
  { value: "summer", label: "Summer", icon: <TbSun /> },
  { value: "autumn", label: "Autumn", icon: <TbLeaf /> },
  { value: "winter", label: "Winter", icon: <TbSnowflake /> },
];

/** The tree with a link box, seasons, a scan view and a share button. */
export function QRTreeMaker({
  defaultValue = "https://example.com",
  defaultSeason = "summer",
  maxLength = 120,
  className,
}: {
  defaultValue?: string;
  defaultSeason?: Season;
  maxLength?: number;
  className?: string;
}) {
  const [link, setLink] = useState(defaultValue);
  const [season, setSeason] = useState<Season>(defaultSeason);
  const [scan, setScan] = useState(false);
  const tree = useRef<QRTreeHandle>(null);
  const share = async () => {
    const blob = await tree.current?.toBlob();
    if (!blob) return;
    const file = new File([blob], `${season}-tree.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] }) && matchMedia("(pointer: coarse)").matches)
      return void navigator.share({ files: [file] }).catch(() => {});
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: file.name }).click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className={cn("grid w-full max-w-xl justify-items-center gap-4", className)}>
      <QRTree ref={tree} value={link} season={season} scan={scan} onScanChange={setScan} className="max-w-80" />
      <div className="grid w-full gap-2 rounded-xl bg-card p-2 shadow-raised">
        <label className="flex h-10 items-center gap-2 rounded-lg bg-field px-3 text-sm focus-within:outline-2 focus-within:outline-ring">
          <TbLink aria-hidden className="shrink-0 text-muted-foreground" />
          <span className="sr-only">Link</span>
          <input
            type="text"
            inputMode="url"
            value={link}
            maxLength={maxLength}
            placeholder="Paste a link"
            className="min-w-0 flex-1 bg-transparent outline-none"
            onChange={(e) => setLink(e.target.value)}
          />
          {link && (
            <button
              type="button"
              aria-label="Clear link"
              className="text-muted-foreground transition-colors duration-150 hover:text-foreground"
              onClick={() => setLink("")}
            >
              <TbX />
            </button>
          )}
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            label="Season"
            value={[season]}
            onValueChange={([next]) => next && setSeason(next as Season)}
            options={seasons.map((s) => ({ value: s.value, label: s.label }))}
          />
          <Button variant="secondary" size="sm" className="ms-auto" onClick={() => setScan(!scan)}>
            {scan ? <TbCube /> : <TbQrcode />}
            {scan ? "Show tree" : "Scan view"}
          </Button>
          <Button size="sm" onClick={() => void share()}>
            <TbShare2 />
            Share
          </Button>
        </div>
      </div>
    </div>
  );
}
