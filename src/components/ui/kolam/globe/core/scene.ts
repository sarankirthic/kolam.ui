import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DoubleSide,
  GreaterDepth,
  Group,
  LessEqualDepth,
  LinearFilter,
  LineSegments,
  Mesh,
  NormalBlending,
  Points,
  RedFormat,
  RepeatWrapping,
  ShaderMaterial,
  SphereGeometry,
  UnsignedByteType,
  Vector2,
  Vector3,
} from "three";
import { arcSamples, heatField, landDots, landMaskData, latLonToVector3 } from "../utils";
import { LAND_MASK_HEIGHT, LAND_MASK_WIDTH } from "../landMask";

/** px = worldSize * viewportScale / depth */
export const viewportScale = (heightCss: number, dpr: number, fovDeg: number) =>
  (heightCss * dpr) / (2 * Math.tan((fovDeg * Math.PI) / 360));

// ---------------------------------------------------------------- land dots

export type DotsObject = Points<BufferGeometry, ShaderMaterial>;

export function createDots(o: {
  density: number;
  size: number;
  color: string;
  minLatitude: number;
  shadow: number;
  heatColors?: [string, string, string];
  shape?: "square" | "round";
  layout?: "grid" | "fibonacci";
}): DotsObject {
  const { positions, random } = landDots(o.density, o.minLatitude, o.layout ?? "fibonacci");
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(positions, 3));
  geo.setAttribute("aRandom", new BufferAttribute(random, 1));
  geo.setAttribute("aHeat", new BufferAttribute(new Float32Array(random.length), 1));
  const [lo, mid, hi] = o.heatColors ?? ["#ec8d68", "#ff5a1f", "#fd190d"];
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    uniforms: {
      uColor: { value: new Color(o.color) },
      uSize: { value: o.size },
      uViewport: { value: 800 },
      uLight: { value: new Vector3(0.8, 0.35, 0.5).normalize() }, // view space
      uShadow: { value: o.shadow },
      uFade: { value: 1 },
      uHeatOn: { value: 0 },
      uHeatLow: { value: new Color(lo) },
      uHeatMid: { value: new Color(mid) },
      uHeatHigh: { value: new Color(hi) },
      uSquare: { value: o.shape === "square" ? 1 : 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uSize; uniform float uViewport; uniform vec3 uLight; uniform float uShadow; uniform float uHeatOn;
      attribute float aRandom; attribute float aHeat;
      varying float vA; varying float vHeat;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normalize(position));
        float facing = clamp(dot(n, normalize(-mv.xyz)), 0.0, 1.0);
        // lit hemisphere bright, far side falls to uShadow; the light follows the pointer
        float lit = smoothstep(-0.1, 0.9, dot(n, uLight));
        float hot = aHeat * uHeatOn;
        // hot dots shrug off some of the shadow so hotspots read on the dark side too
        vA = smoothstep(0.0, 0.3, facing) * mix(mix(uShadow + 0.25 * uHeatOn, 1.0, lit), 1.0, smoothstep(0.1, 0.7, hot) * 0.85) * (0.85 + 0.15 * aRandom);
        vHeat = aHeat;
        gl_PointSize = uSize * (0.6 + 0.4 * facing) * (1.0 + 0.45 * hot) * uViewport / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uFade; uniform float uHeatOn; uniform float uSquare;
      uniform vec3 uHeatLow; uniform vec3 uHeatMid; uniform vec3 uHeatHigh;
      varying float vA; varying float vHeat;
      vec3 ramp(float h) { return h < 0.5 ? mix(uHeatLow, uHeatMid, h * 2.0) : mix(uHeatMid, uHeatHigh, h * 2.0 - 1.0); }
      void main() {
        vec2 q = abs(gl_PointCoord - 0.5);
        // square tiles (pixel look) or round dots
        float d = uSquare > 0.5 ? max(q.x, q.y) : length(q);
        if (d > 0.5) discard;
        float a = 1.0 - smoothstep(uSquare > 0.5 ? 0.34 : 0.32, uSquare > 0.5 ? 0.42 : 0.5, d);
        vec3 col = mix(uColor, ramp(vHeat), uHeatOn);
        gl_FragColor = vec4(col, a * vA * uFade);
        #include <colorspace_fragment>
      }`,
  });
  const pts = new Points(geo, mat);
  pts.renderOrder = 2;
  pts.frustumCulled = false;
  return pts;
}

/** Recompute the static heat from city points (a few ms; only when the data changes). */
export function setDotHeat(dots: DotsObject, points: Parameters<typeof heatField>[1], radius = 9, scale = 1) {
  const attr = dots.geometry.attributes.aHeat as BufferAttribute;
  (attr.array as Float32Array).set(
    heatField(dots.geometry.attributes.position.array as Float32Array, points, radius, scale),
  );
  attr.needsUpdate = true;
}

export function setDotHeatColors(dots: DotsObject, c: [string, string, string]) {
  const u = dots.material.uniforms;
  u.uHeatLow.value.set(c[0]);
  u.uHeatMid.value.set(c[1]);
  u.uHeatHigh.value.set(c[2]);
}

// ---------------------------------------------------------------- far-side dots

let maskTexture: DataTexture | null = null;
/** Land mask as a GPU texture (shared, created once). */
export function landMaskTexture(): DataTexture {
  if (maskTexture) return maskTexture;
  const src = landMaskData();
  const px = new Uint8Array(src.length);
  for (let i = 0; i < src.length; i++) px[i] = src[i] ? 255 : 0;
  const tex = new DataTexture(px, LAND_MASK_WIDTH, LAND_MASK_HEIGHT, RedFormat, UnsignedByteType);
  tex.wrapS = RepeatWrapping;
  tex.magFilter = tex.minFilter = LinearFilter; // soft coasts
  tex.needsUpdate = true;
  return (maskTexture = tex);
}

export type BackDotsObject = Points<BufferGeometry, ShaderMaterial>;

/**
 * The far side's land, seen faintly through the oceans. Shares the front dots' geometry.
 * For each far-side dot, the vertex shader follows the view ray back to where it enters the
 * globe on the near side and samples the land mask there: if there's land in front, the dot
 * is hidden, so the far side only shows through empty sea.
 */
export function createBackDots(front: DotsObject, o: { color: string; opacity: number }): BackDotsObject {
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false, // drawn over the globe body, under everything on the near side
    uniforms: {
      uColor: { value: new Color(o.color) },
      uOpacity: { value: o.opacity },
      uSize: front.material.uniforms.uSize,
      uViewport: front.material.uniforms.uViewport,
      uFade: { value: 1 },
      uCam: { value: new Vector3(0, 0, 5) }, // camera position in globe space
      uMask: { value: landMaskTexture() },
    },
    vertexShader: /* glsl */ `
      uniform float uSize; uniform float uViewport; uniform vec3 uCam; uniform sampler2D uMask;
      attribute float aRandom;
      varying float vA;
      const float PI = 3.141592653589793;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 p = normalize(position);
        vec3 n = normalize(normalMatrix * p);
        float facing = dot(n, normalize(-mv.xyz)); // < 0 on the far side
        float back = -facing;
        // where the view ray to this dot enters the globe on the near side
        vec3 d = normalize(p - uCam);
        float b = dot(uCam, d);
        float disc = max(0.0, b * b - (dot(uCam, uCam) - 1.0));
        vec3 q = uCam + d * (-b - sqrt(disc));
        float lat = asin(clamp(q.y, -1.0, 1.0));
        float theta = atan(q.z, -q.x); // matches latLonToVector3
        vec2 uv = vec2(fract(theta / (2.0 * PI)), 0.5 - lat / PI);
        float landInFront = texture2D(uMask, uv).r;
        // only on the far side, only through sea, fading in from the rim
        vA = step(0.0, back) * smoothstep(0.02, 0.2, back) * (1.0 - smoothstep(0.15, 0.5, landInFront))
           // depth cue: dimmer toward the middle of the far side
           * mix(1.0, 0.7, back) * (0.85 + 0.15 * aRandom);
        // smaller toward the middle of the far side
        gl_PointSize = uSize * mix(0.9, 0.55, back) * uViewport / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity; uniform float uFade;
      varying float vA;
      void main() {
        if (vA < 0.003) discard;
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = 1.0 - smoothstep(0.3, 0.5, d);
        gl_FragColor = vec4(uColor, a * vA * uOpacity * uFade);
        #include <colorspace_fragment>
      }`,
  });
  const pts = new Points(front.geometry, mat);
  pts.renderOrder = 1; // after the body, before the near-side dots
  pts.frustumCulled = false;
  return pts;
}

// ---------------------------------------------------------------- body + atmosphere

export function createBody(o: { color: string; opacity: number; rim: string; rimStrength: number }) {
  const mesh = new Mesh(
    new SphereGeometry(0.993, 96, 64),
    new ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        uColor: { value: new Color(o.color) },
        uOpacity: { value: o.opacity },
        uRim: { value: new Color(o.rim) },
        uRimStrength: { value: o.rimStrength },
        uFade: { value: 1 },
      },
      vertexShader: /* glsl */ `
        varying float vF;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vF = clamp(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)), 0.0, 1.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform vec3 uRim; uniform float uOpacity; uniform float uRimStrength; uniform float uFade;
        varying float vF;
        void main() {
          float rim = pow(1.0 - vF, 3.0) * uRimStrength;
          float a = uOpacity + rim;
          gl_FragColor = vec4(mix(uColor, uRim, clamp(rim / max(a, 1e-4), 0.0, 1.0)), clamp(a, 0.0, 1.0) * uFade);
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.renderOrder = 0;
  return mesh;
}

export function createAtmosphere(o: { color: string; opacity: number }) {
  const size = 1.16;
  const mesh = new Mesh(
    new SphereGeometry(size, 96, 64),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: BackSide,
      uniforms: {
        uColor: { value: new Color(o.color) },
        uOpacity: { value: o.opacity },
        uSize: { value: size },
        uFade: { value: 1 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vN;
        void main() { vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uOpacity; uniform float uSize; uniform float uFade;
        varying vec3 vN;
        void main() {
          float r = uSize * sqrt(max(0.0, 1.0 - vN.z * vN.z));
          float t = clamp((r - 0.98) / (uSize - 0.98), 0.0, 1.0);
          gl_FragColor = vec4(uColor, pow(1.0 - t, 2.6) * uOpacity * uFade);
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.renderOrder = 1;
  return mesh;
}

// ---------------------------------------------------------------- graticule

export function createGraticule(o: { step: number; color: string; opacity: number }) {
  const pts: number[] = [];
  const v = new Vector3(),
    w = new Vector3();
  const seg = (a: Vector3, b: Vector3) => pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
  const R = 1.001;
  for (let lon = -180; lon < 180; lon += o.step)
    for (let lat = -88; lat < 88; lat += 2) seg(latLonToVector3(lat, lon, R, v), latLonToVector3(lat + 2, lon, R, w));
  for (let lat = -90 + o.step; lat < 90; lat += o.step)
    for (let lon = -180; lon < 180; lon += 2) seg(latLonToVector3(lat, lon, R, v), latLonToVector3(lat, lon + 2, R, w));
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(pts), 3));
  const lines = new LineSegments(
    geo,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uColor: { value: new Color(o.color) }, uOpacity: { value: o.opacity }, uFade: { value: 1 } },
      vertexShader: /* glsl */ `
        varying float vF;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vF = clamp(dot(normalize(normalMatrix * normalize(position)), normalize(-mv.xyz)), 0.0, 1.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uOpacity; uniform float uFade;
        varying float vF;
        void main() {
          gl_FragColor = vec4(uColor, uOpacity * (0.35 + 0.65 * vF) * uFade);
          #include <colorspace_fragment>
        }`,
    }),
  );
  lines.renderOrder = 1;
  lines.frustumCulled = false;
  return lines;
}

// ---------------------------------------------------------------- arcs

export interface ArcInput {
  from: Vector3;
  to: Vector3;
  color: string;
  animated: boolean;
  speed: number;
  lift: number;
  opacity: number;
  showHidden: boolean;
  /** Width multiplier for this arc. */
  width?: number;
}

// Thick lines: each segment is a quad extruded sideways in screen space, so the
// width is in pixels and stays the same at any zoom (WebGL lines are always 1 px).
const ARC_VERT = /* glsl */ `
  uniform vec2 uResolution; uniform float uWidth;
  attribute vec3 aOther; attribute float aSide; attribute float aDirSign; attribute float aWidth;
  attribute float aT; attribute float aDist; attribute vec3 aColor; attribute vec4 aMeta;
  varying float vT; varying float vDist; varying vec3 vC; varying vec4 vM; varying float vEdge; varying float vFacing;
  void main() {
    vT = aT; vDist = aDist; vC = aColor; vM = aMeta; vEdge = aSide;
    // how much the ground point under this part of the arc faces the viewer (1 = centre, <0 = far side)
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vFacing = dot(normalize(normalMatrix * normalize(position)), normalize(-mvPos.xyz));
    mat4 mvp = projectionMatrix * modelViewMatrix;
    vec4 a = mvp * vec4(position, 1.0);
    vec4 b = mvp * vec4(aOther, 1.0);
    vec2 sa = a.xy / a.w * uResolution, sb = b.xy / b.w * uResolution;
    // aDirSign makes both ends of a segment agree on its direction, so aSide is the true geometric side
    vec2 dir = normalize((sb - sa) * aDirSign + vec2(1e-6));
    vec2 nrm = vec2(-dir.y, dir.x);
    a.xy += nrm * aSide * uWidth * aWidth * 0.5 / uResolution * a.w; // px → NDC → clip
    gl_Position = a;
  }`;

// aMeta: x = speed (0 = static), y = opacity, z = phase, w = show hidden part (back pass only)
const ARC_FRAG = (back: boolean) => /* glsl */ `
  uniform float uTime; uniform float uFade; uniform float uHideAway;
  varying float vT; varying float vDist; varying vec3 vC; varying vec4 vM; varying float vEdge; varying float vFacing;
  void main() {
    float edge = 1.0 - smoothstep(0.55, 1.0, abs(vEdge)); // soft sides
    float ends = smoothstep(0.0, 0.04, vT) * smoothstep(1.0, 0.96, vT);
    float glow = 0.0;
    if (vM.x > 0.0) {
      float head = fract(uTime * 0.28 * vM.x + vM.z);
      float d = vT - head;
      glow = d < 0.0 ? exp(d * 14.0) : exp(-d * 90.0); // bright head, soft tail
    }
    ${
      back
        ? `// hidden behind the globe: faint dashes, the travelling glow still shows through
    if (vM.w < 0.5 || fract(vDist / 0.035) > 0.55) discard;
    float a = (vM.y * 0.28 + 0.35 * glow) * ends;`
        : `float a = (vM.y * 0.9 + (1.0 - vM.y * 0.9) * glow) * ends;`
    }
    // "front" visibility: parts of an arc over the far hemisphere fade out, even above the horizon
    float away = mix(1.0, smoothstep(0.02, 0.28, vFacing), uHideAway);
    gl_FragColor = vec4(mix(vC, vec3(1.0, 0.92, 0.85), glow * 0.35), a * edge * away * uFade);
    #include <colorspace_fragment>
  }`;

export interface ArcsObject {
  group: Group;
  update(dt: number, fade: number): void;
  /** "front": arcs fade out as they turn away, nothing drawn behind the globe. "through": hidden parts show as faint dashes. */
  setVisibility(mode: "front" | "through"): void;
  /** Drawing-buffer size in px (canvas width/height × DPR) and line width in CSS px. */
  setResolution(w: number, h: number, dpr: number, widthPx: number): void;
  dispose(): void;
}

/**
 * All arcs in two draw calls sharing one geometry:
 * - front pass: normal depth test, so the globe hides what's behind it;
 * - back pass: depthFunc = Greater, so it draws ONLY where the globe hides the arc,
 *   as faint, thinner dashes. Long arcs are lifted higher so they visibly climb over the horizon.
 */
export function createArcs(arcs: ArcInput[]): ArcsObject {
  const pos: number[] = [],
    other: number[] = [],
    side: number[] = [],
    dirSign: number[] = [],
    wid: number[] = [];
  const t: number[] = [],
    dist: number[] = [],
    col: number[] = [],
    meta: number[] = [];
  const c = new Color();
  arcs.forEach((a, i) => {
    const s = arcSamples(a.from, a.to, a.lift, 96);
    const n = s.length / 3 - 1;
    const cum = [0];
    for (let k = 1; k <= n; k++)
      cum.push(
        cum[k - 1] + Math.hypot(s[k * 3] - s[k * 3 - 3], s[k * 3 + 1] - s[k * 3 - 2], s[k * 3 + 2] - s[k * 3 - 1]),
      );
    c.set(a.color);
    const m = [a.animated ? a.speed : 0, a.opacity, (i * 0.37) % 1, a.showHidden ? 1 : 0];
    for (let k = 0; k < n; k++) {
      // quad for segment k → k+1: two triangles. [vertex, geometric side]
      const quad: [number, number][] = [
        [k, 1],
        [k, -1],
        [k + 1, -1],
        [k, 1],
        [k + 1, -1],
        [k + 1, 1],
      ];
      for (const [j, sd] of quad) {
        const o = j === k ? k + 1 : k; // the segment's other end, for the screen direction
        pos.push(s[j * 3], s[j * 3 + 1], s[j * 3 + 2]);
        other.push(s[o * 3], s[o * 3 + 1], s[o * 3 + 2]);
        side.push(sd);
        dirSign.push(j === k ? 1 : -1);
        wid.push(a.width ?? 1);
        t.push(j / n);
        dist.push(cum[j]);
        col.push(c.r, c.g, c.b);
        meta.push(...m);
      }
    }
  });
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute("aOther", new BufferAttribute(new Float32Array(other), 3));
  geo.setAttribute("aSide", new BufferAttribute(new Float32Array(side), 1));
  geo.setAttribute("aDirSign", new BufferAttribute(new Float32Array(dirSign), 1));
  geo.setAttribute("aWidth", new BufferAttribute(new Float32Array(wid), 1));
  geo.setAttribute("aT", new BufferAttribute(new Float32Array(t), 1));
  geo.setAttribute("aDist", new BufferAttribute(new Float32Array(dist), 1));
  geo.setAttribute("aColor", new BufferAttribute(new Float32Array(col), 3));
  geo.setAttribute("aMeta", new BufferAttribute(new Float32Array(meta), 4));
  const mk = (back: boolean) =>
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      depthFunc: back ? GreaterDepth : LessEqualDepth,
      uniforms: {
        uTime: { value: 0 },
        uFade: { value: 1 },
        uResolution: { value: new Vector2(800, 800) },
        uWidth: { value: 2.2 },
        uHideAway: { value: 1 },
      },
      vertexShader: ARC_VERT,
      fragmentShader: ARC_FRAG(back),
    });
  const front = new Mesh(geo, mk(false));
  const back = new Mesh(geo, mk(true));
  front.renderOrder = 3;
  back.renderOrder = 1; // after the globe body has written depth
  front.frustumCulled = back.frustumCulled = false;
  const group = new Group();
  group.add(back, front);
  let time = 0;
  return {
    group,
    update(dt, fade) {
      time += dt;
      for (const m of [front.material, back.material]) {
        m.uniforms.uTime.value = time;
        m.uniforms.uFade.value = fade;
      }
    },
    setVisibility(mode) {
      const front_ = mode === "front";
      front.material.uniforms.uHideAway.value = front_ ? 1 : 0;
      back.visible = !front_;
    },
    setResolution(w, h, dpr, widthPx) {
      // the shader works in half-resolution units (NDC × res/2 = px from centre)
      front.material.uniforms.uResolution.value.set(w / 2, h / 2);
      back.material.uniforms.uResolution.value.set(w / 2, h / 2);
      front.material.uniforms.uWidth.value = widthPx * dpr;
      back.material.uniforms.uWidth.value = widthPx * dpr * 0.7; // hidden part a little thinner
    },
    dispose() {
      geo.dispose();
      front.material.dispose();
      back.material.dispose();
    },
  };
}
