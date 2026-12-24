"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** Particle sphere: raw WebGL2, no dependencies. All motion runs in the vertex shader. */
export interface ParticleSphereProps {
  /** Shape inside the sphere: "+" or any short text. "" for none. Default "+". */
  glyph?: string;
  /** Mid-tone colour, hex. Lit dots go to `highlight`, unlit ones fade out. */
  accent?: string;
  highlight?: string;
  /** Dots in the main shell. Halo, dust and glyph scale with it. Default 15000. */
  count?: number;
  /** Sphere radius as a fraction of half the canvas's short side. Default 0.62. */
  radius?: number;
  /** Shell surface ripple, 0 = perfect sphere. Default 0.02. */
  ripple?: number;
  /** Auto-spin speed, radians per second. Negative turns the other way, 0 = still. Default 0.3. */
  spin?: number;
  /** Dot size multiplier. Default 1. */
  dotSize?: number;
  /** Drag left or right to turn it. Default true. */
  draggable?: boolean;
  /** Direction the light comes from (x right, y up, z to viewer). */
  light?: [number, number, number];
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
}

const defaults: Required<Omit<ParticleSphereProps, "className" | "style" | "ariaLabel">> = {
  glyph: "+",
  accent: "#54d18a",
  highlight: "#ffffff",
  count: 15000,
  radius: 0.62,
  ripple: 0.02,
  spin: 0.3,
  dotSize: 1,
  draggable: true,
  light: [-0.8, 0.52, 0.2],
};

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 aPos;   // xyz, kind: 0 shell, 1 halo, 2 dust, 3 glyph
layout(location=1) in vec3 aSeed;
uniform float uTime, uRadius, uRipple, uSpin, uDot, uDpr;
uniform vec2 uRes;
uniform vec3 uLight, uAccent, uHigh;
out vec4 vColor;

mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }

float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.;
}

void main(){
  float kind=aPos.w, size=1., alpha=1.;
  vec3 p;
  mat3 turn=rotX(.14)*rotY(uSpin);   // one turn for shell, halo, dust and glyph

  if(kind<2.5){
    vec3 q=aPos.xyz, d=turn*q;
    float wave=noise(q*3.4+vec3(0,uTime*.25,uTime*.14))+.5*noise(q*7.+uTime*.35);
    float r=1.+wave*uRipple;
    if(kind>1.5){                       // dust leaving the lit side
      float life=fract(uTime*(.05+.07*aSeed.y)+aSeed.x);
      r+=life*(.12+.42*aSeed.z*aSeed.z);
      d=normalize(d+.18*life*vec3(noise(d*3.+uTime*.2),noise(d*3.+9.),0));
      alpha=smoothstep(0.,.08,life)*(1.-life)*smoothstep(-.1,.7,dot(d,uLight));
      size=1.15;
    } else if(kind>.5){                 // faint outer halo
      r=1.3+wave*.02+(aSeed.x-.5)*.03; alpha=.42; size=.8;
    }
    p=d*r;
    float rim=pow(1.-abs(d.z),3.);      // dots gather and brighten at the edge
    if(kind<.5){ alpha=mix(.36,1.,rim); size=mix(.7,1.8,rim); }
    else if(kind<1.5) alpha*=mix(.35,1.,rim);
  } else {
    p=turn*aPos.xyz;
    p+=.012*vec3(sin(uTime*1.3+aSeed.x*6.3),cos(uTime*1.1+aSeed.y*6.3),sin(uTime+aSeed.z*6.3));
    size=1.+aSeed.x*1.; alpha=.55+.45*aSeed.y;
  }

  float persp=4.2/(4.2-p.z);
  vec2 s=p.xy*persp;

  // Light falls off across the volume: highlight, accent, then nothing.
  float lit=dot(kind>2.5?p*1.25:normalize(p),uLight)*.5+.5;
  vec3 col=mix(uAccent*.55,uAccent,smoothstep(.2,.5,lit));
  col=mix(col,uHigh,smoothstep(.45,.8,lit));
  alpha*=smoothstep(.02,.62,lit)*mix(.75,1.15,clamp(p.z*.5+.5,0.,1.));
  alpha=min(1.,alpha);

  float px=min(uRes.x,uRes.y)*.5*uRadius;
  gl_Position=vec4(s*px/(uRes*.5),0,1);
  float ps=size*persp*uDot*uDpr*clamp(px/uDpr/230.,.7,1.5)*1.35;
  gl_PointSize=max(ps,1.);
  alpha*=min(1.,ps*ps);
  vColor=vec4(col*alpha,alpha);
}`;

const FRAG = `#version 300 es
precision mediump float;
in vec4 vColor; out vec4 o;
void main(){
  float d=length(gl_PointCoord-.5);
  o=vColor*(1.-smoothstep(.32,.5,d));
}`;

/** Random points inside the drawn glyph, in sphere units. */
function sampleGlyph(glyph: string, n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  if (glyph === "+") {
    g.fillRect(S * 0.39, 0, S * 0.22, S);
    g.fillRect(0, S * 0.39, S, S * 0.22);
  } else {
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    const font = (px: number) => `800 ${px}px system-ui, sans-serif`;
    g.font = font(100);
    const box = (m: TextMetrics) => ({
      w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
      h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
    });
    const b = box(g.measureText(glyph));
    g.font = font((100 * S * 0.96) / Math.max(b.w, b.h, 1));
    const m = g.measureText(glyph);
    g.fillText(
      glyph,
      S / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2,
      S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
    );
  }
  const data = g.getImageData(0, 0, S, S).data;
  const inside: number[] = [];
  for (let i = 0; i < S * S; i++) if (data[i * 4 + 3] > 128) inside.push(i);
  if (!inside.length) return new Float32Array(0);
  for (let i = 0; i < n; i++) {
    const k = inside[(Math.random() * inside.length) | 0];
    out[i * 3] = (((k % S) + Math.random()) / S - 0.5) * 0.98;
    out[i * 3 + 1] = -((((k / S) | 0) + Math.random()) / S - 0.5) * 0.98;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
  }
  return out;
}

function buildParticles(count: number, glyph: string): Float32Array {
  const halo = Math.round(count * 0.17);
  const dust = Math.round(count * 0.12);
  const inner = glyph ? sampleGlyph(glyph, Math.round(count * 0.18)) : new Float32Array(0);
  const data = new Float32Array((count + halo + dust + inner.length / 3) * 7);
  let o = 0;
  const put = (x: number, y: number, z: number, kind: number) => {
    data.set([x, y, z, kind, Math.random(), Math.random(), Math.random()], o);
    o += 7;
  };
  const golden = Math.PI * (3 - Math.sqrt(5));
  [count, halo, dust].forEach((n, kind) => {
    for (let i = 0; i < n; i++) {
      // Even spiral for the shell, random for the rest.
      const y = kind ? Math.random() * 2 - 1 : 1 - (2 * (i + 0.5)) / n;
      const a = kind ? Math.random() * Math.PI * 2 : i * golden;
      const r = Math.sqrt(1 - y * y);
      put(Math.cos(a) * r, y, Math.sin(a) * r, kind);
    }
  });
  for (let i = 0; i < inner.length; i += 3) put(inner[i], inner[i + 1], inner[i + 2], 3);
  return data;
}

function rgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

interface Handle {
  update(options: Required<Omit<ParticleSphereProps, "className" | "style" | "ariaLabel">>): void;
  destroy(): void;
}

/** Draws into `canvas`, which should be sized with CSS. Returns null without WebGL2. */
function createParticleSphere(
  canvas: HTMLCanvasElement,
  options: Required<Omit<ParticleSphereProps, "className" | "style" | "ariaLabel">>,
): Handle | null {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false });
  if (!context) return null;
  const gl: WebGL2RenderingContext = context;

  let opts = options;
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let total = 0;
  let u: Record<string, WebGLUniformLocation | null> = {};

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0;
  let last = 0;
  let time = 6;
  let angle = 0.25;
  let visible = true;
  let destroyed = false;
  let velocity = opts.spin;
  let dragId: number | null = null;
  let dragX = 0;
  let turned = 0; // radians dragged since the last frame

  function compile(type: number, src: string) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost())
      throw new Error(gl.getShaderInfoLog(s) ?? "Shader failed to compile");
    return s;
  }

  function upload() {
    const data = buildParticles(Math.max(1, Math.round(opts.count)), opts.glyph);
    total = data.length / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  }

  function setup() {
    const p = gl.createProgram()!;
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    program = p;
    u = {};
    for (const n of ["Time", "Radius", "Ripple", "Spin", "Dot", "Dpr", "Res", "Light", "Accent", "High"])
      u[n] = gl.getUniformLocation(p, "u" + n);
    vao = gl.createVertexArray();
    buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    upload();
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  function draw() {
    if (gl.isContextLost() || !program) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    const [x, y, z] = opts.light;
    const len = Math.hypot(x, y, z) || 1;
    gl.uniform1f(u.Time, time);
    gl.uniform1f(u.Radius, opts.radius);
    gl.uniform1f(u.Ripple, opts.ripple);
    gl.uniform1f(u.Spin, angle);
    gl.uniform1f(u.Dot, opts.dotSize);
    gl.uniform1f(u.Dpr, dpr);
    gl.uniform2f(u.Res, w, h);
    gl.uniform3f(u.Light, x / len, y / len, z / len);
    gl.uniform3f(u.Accent, ...rgb(opts.accent));
    gl.uniform3f(u.High, ...rgb(opts.highlight));
    gl.drawArrays(gl.POINTS, 0, total);
  }

  function frame(t: number) {
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    time += dt;
    if (dragId !== null) {
      // The drag already moved the angle; just track its speed for the glide.
      if (dt > 0) velocity += (turned / dt - velocity) * (1 - Math.exp(-dt * 20));
      velocity = Math.max(-12, Math.min(12, velocity));
      turned = 0;
    } else {
      // Glide: ease from the release speed back to the auto-spin.
      velocity += (opts.spin - velocity) * (1 - Math.exp(-dt * 1.6));
      angle = (angle + dt * velocity) % (Math.PI * 2);
    }
    draw();
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (destroyed) return;
    if (reduced.matches) draw();
    else if (visible) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  function onDown(e: PointerEvent) {
    if (!opts.draggable || dragId !== null || e.button !== 0) return;
    dragId = e.pointerId;
    dragX = e.clientX;
    turned = velocity = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  }
  function onMove(e: PointerEvent) {
    if (e.pointerId !== dragId) return;
    // Dragging one sphere radius turns it one radian, so dots stay under the pointer.
    const unit = (Math.min(canvas.clientWidth, canvas.clientHeight) / 2) * opts.radius;
    const step = (e.clientX - dragX) / Math.max(unit, 1);
    dragX = e.clientX;
    angle += step;
    turned += step;
    if (!raf) draw();
  }
  function onUp(e: PointerEvent) {
    if (e.pointerId !== dragId) return;
    dragId = null;
    applyStyle();
  }
  function applyStyle() {
    canvas.style.cursor = opts.draggable ? "grab" : "";
    // Sideways swipes turn the sphere; vertical swipes still scroll the page.
    canvas.style.touchAction = opts.draggable ? "pan-y" : "";
  }
  function onLost(e: Event) {
    e.preventDefault();
    cancelAnimationFrame(raf);
  }
  function onRestored() {
    setup();
    sync();
  }

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  });
  const ro = new ResizeObserver(() => {
    if (!raf) draw();
  });

  setup();
  io.observe(canvas);
  ro.observe(canvas);
  reduced.addEventListener("change", sync);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("lostpointercapture", onUp);
  applyStyle();
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  sync();

  return {
    update(next) {
      const before = opts;
      opts = next;
      if (opts.count !== before.count || opts.glyph !== before.glyph) upload();
      if (!opts.draggable) dragId = null;
      if (dragId === null) applyStyle();
      if (!raf) draw();
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      reduced.removeEventListener("change", sync);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("lostpointercapture", onUp);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}

/** A draggable sphere of particles drawn in raw WebGL2, with an optional glyph lit up inside it. */
export function ParticleSphere({ className, style, ariaLabel = "Particle sphere", ...options }: ParticleSphereProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<Handle | null>(null);
  const merged = { ...defaults, ...options };

  useEffect(() => {
    if (canvas.current) handle.current = createParticleSphere(canvas.current, merged);
    return () => {
      handle.current?.destroy();
      handle.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    handle.current?.update(merged);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [merged.glyph, merged.accent, merged.highlight, merged.count, merged.radius, merged.ripple, merged.spin, merged.dotSize, merged.draggable, merged.light]);

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={ariaLabel}
      className={cn("h-full w-full", className)}
      style={style}
    />
  );
}
