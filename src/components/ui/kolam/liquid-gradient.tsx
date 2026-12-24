"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { clamp, useReducedMotion } from "@/lib/kolam/utils";

/* After "Interactive Liquid Gradient" by Cameron Knight: https://codepen.io/cameronknight/pen/ogxWmBP
   Written again in plain WebGL2, so it needs no 3D library. */

const MAX_COLORS = 6;
const TRAIL = 10;

const VERT = `#version 300 es
void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.); gl_Position=vec4(p,0,1); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime, uGrain;
uniform vec3 uColors[${MAX_COLORS}];
uniform int uCount;
uniform vec4 uTrail[${TRAIL}];   // where the pointer was, and how hard it pushed
out vec4 outColor;

float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }

void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float aspect=uRes.x/uRes.y;
  for(int i=0;i<${TRAIL};i++){
    vec2 d=uv-uTrail[i].xy; d.x*=aspect;
    uv-=uTrail[i].zw*exp(-dot(d,d)*14.);
  }
  vec2 p=(uv-.5)*vec2(clamp(aspect,.6,2.),1.)*1.15;
  // Bending the space a few times over is what makes it look liquid.
  for(float i=1.;i<4.;i++) p+=.2/i*sin(p.yx*1.7*i+uTime*(.4+.1*i)+i*vec2(1.7,2.9));
  // Each color drifts around on its own, and the nearest one wins softly.
  vec3 sum=vec3(0); float total=0.;
  for(int i=0;i<uCount;i++){
    float f=float(i);
    vec2 c=vec2(sin(uTime*(.31+.05*f)+f*2.4), cos(uTime*(.27+.04*f)+f*1.9))*vec2(.85,.55);
    float w=exp(-5.*dot(p-c,p-c));
    sum+=uColors[i]*uColors[i]*w; total+=w;
  }
  vec3 color=sqrt(sum/max(total,1e-6));
  color+=(hash(gl_FragCoord.xy+fract(uTime*7.)*91.)-.5)*uGrain;
  outColor=vec4(color,1);
}`;

const DEFAULT_COLORS = ["#f4511a", "#8657d6", "#2a1130", "#f4511a", "#c2558f"];

/** Any CSS color as numbers from 0 to 1, by painting one pixel with it. */
function toRgb(colors: string[]) {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  return colors.slice(0, MAX_COLORS).flatMap((color) => {
    g.fillStyle = "#000";
    g.fillStyle = color;
    g.fillRect(0, 0, 1, 1);
    return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((n) => n / 255);
  });
}

/** Colors that flow into each other like liquid and part around the pointer. */
export function LiquidGradient({
  colors = DEFAULT_COLORS,
  speed = 1,
  grain = 0.1,
  interactive = true,
  paused,
  className,
}: {
  /** Two to six CSS colors. Repeat one to give it more room. */
  colors?: string[];
  /** 1 is normal, 2 is twice as fast. */
  speed?: number;
  /** Film grain, from 0 to about 0.3. */
  grain?: number;
  /** Lets the pointer push the colors around. */
  interactive?: boolean;
  paused?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion() || !!paused;
  const latest = useRef({ colors, speed, grain, interactive, still });
  const refresh = useRef(() => {});
  const key = colors.join("|");

  useEffect(() => {
    latest.current = { colors, speed, grain, interactive, still };
    refresh.current();
  }, [key, speed, grain, interactive, still]);

  useEffect(() => {
    const c = canvas.current!;
    const gl = c.getContext("webgl2", { antialias: false });
    if (!gl) return; // The CSS gradient below stays in view.
    const program = gl.createProgram();
    const shaders = [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ].map(([type, source]) => {
      const shader = gl.createShader(type as number)!;
      gl.shaderSource(shader, source as string);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("LiquidGradient:", gl.getProgramInfoLog(program), gl.getShaderInfoLog(shaders[1]));
      return;
    }
    gl.useProgram(program);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const spots = {
      res: at("uRes"),
      time: at("uTime"),
      grain: at("uGrain"),
      colors: at("uColors"),
      count: at("uCount"),
      trail: at("uTrail"),
    };

    let frame = 0,
      last = 0,
      time = 8, // a moment where the colors are well spread out
      visible = true;
    const trail = Array.from({ length: TRAIL }, () => ({ x: 0, y: 0, dx: 0, dy: 0 }));
    let next = 0;
    let hand: { x: number; y: number } | null = null;

    const draw = () => {
      gl.uniform2f(spots.res, c.width, c.height);
      gl.uniform1f(spots.time, time);
      gl.uniform4fv(
        spots.trail,
        trail.flatMap((t) => [t.x, t.y, t.dx, t.dy]),
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt * latest.current.speed;
      // Each push eases off over about a second.
      const fade = Math.exp(-dt * 2.6);
      for (const t of trail) {
        t.dx *= fade;
        t.dy *= fade;
      }
      draw();
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      const now = latest.current;
      const rgb = toRgb(now.colors.length ? now.colors : DEFAULT_COLORS);
      gl.uniform3fv(spots.colors, rgb);
      gl.uniform1i(spots.count, rgb.length / 3);
      gl.uniform1f(spots.grain, now.grain);
      draw();
      last = performance.now();
      if (visible && !now.still) frame = requestAnimationFrame(loop);
    };
    refresh.current = start;

    const resize = new ResizeObserver(() => {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      c.width = Math.max(1, Math.round(c.clientWidth * d));
      c.height = Math.max(1, Math.round(c.clientHeight * d));
      gl.viewport(0, 0, c.width, c.height);
      start();
    });
    resize.observe(c);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    seen.observe(c);
    // Listens on the window, because a background usually has content on top of it.
    const move = (e: PointerEvent) => {
      if (!latest.current.interactive || latest.current.still || !visible) return;
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width,
        y = 1 - (e.clientY - r.top) / r.height;
      const from = hand;
      hand = x > -0.1 && x < 1.1 && y > -0.1 && y < 1.1 ? { x, y } : null;
      if (!from || !hand) return;
      if (Math.hypot(x - from.x, y - from.y) < 0.012) {
        hand = from; // Too short to count yet, so let it add up.
        return;
      }
      trail[next] = { x, y, dx: clamp((x - from.x) * 1.4, -0.12, 0.12), dy: clamp((y - from.y) * 1.4, -0.12, 0.12) };
      next = (next + 1) % TRAIL;
    };
    window.addEventListener("pointermove", move, { passive: true });
    c.addEventListener("webglcontextlost", stop);
    function stop() {
      cancelAnimationFrame(frame);
      refresh.current = () => {};
    }
    return () => {
      stop();
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener("pointermove", move);
      c.removeEventListener("webglcontextlost", stop);
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={cn("block h-64 w-full", className)}
      style={{ background: `linear-gradient(120deg, ${colors.length > 1 ? colors.join(", ") : DEFAULT_COLORS.join(", ")})` }}
    />
  );
}
