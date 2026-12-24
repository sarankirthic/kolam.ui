"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Matrix4, type Group, type PerspectiveCamera } from "three";
import { Vector3 } from "three";
import {
  createArcs,
  createAtmosphere,
  createBackDots,
  createBody,
  createDots,
  createGraticule,
  setDotHeat,
  setDotHeatColors,
  viewportScale,
} from "./core/scene";
import { updateOverlays, type CalloutTarget, type FrontState, type MarkerTarget } from "./core/overlay";
import type { MotionController } from "./core/motion";
import { DEG, latLonToVector3, type RegionPalette } from "./utils";
import type { RegionArc, RegionCallout, RegionHeatPoint, RegionMarker } from "./types";

type Disposable = { geometry: { dispose(): void }; material: { dispose(): void } };
const useDispose = (o: Disposable) =>
  useEffect(
    () => () => {
      o.geometry.dispose();
      o.material.dispose();
    },
    [o],
  );

export interface SceneProps {
  motion: MotionController;
  pal: RegionPalette;
  accent: string;
  dotDensity: number;
  dotSize: number;
  minLatitude: number;
  showGraticule: boolean;
  graticuleStep: number;
  showAtmosphere: boolean;
  tilt: number; // degrees
  roll: number; // degrees
  dotShape: "square" | "round";
  dotLayout: "grid" | "fibonacci";
  parallaxShift: number;
  fitRadius: number;
  markers: RegionMarker[];
  arcs: RegionArc[];
  callouts: RegionCallout[];
  markerEls: MutableRefObject<Map<string, HTMLElement>>;
  calloutEls: MutableRefObject<Map<string, HTMLElement>>;
  heatPoints: RegionHeatPoint[];
  heatmap: boolean;
  heatRadius: number;
  heatScale: number;
  heatColors: [string, string, string];
  calloutMode: "front" | "all";
  showArcs: boolean;
  arcWidth: number;
  arcVisibility: "front" | "through";
  showBackside: boolean;
  backsideOpacity: number;
}

const FOV = 30;
const BASE_LIGHT = new Vector3(0.8, 0.35, 0.5).normalize();

export function Scene(p: SceneProps) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const tiltGroup = useRef<Group>(null);
  const parallaxGroup = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const fade = useRef(0);
  const heat = useRef(p.heatmap ? 1 : 0);
  const arcsOn = useRef(p.showArcs ? 1 : 0);

  const dots = useMemo(
    () =>
      createDots({
        density: p.dotDensity,
        size: p.dotSize,
        color: p.pal.dots,
        minLatitude: p.minLatitude,
        shadow: p.pal.shadow,
        shape: p.dotShape,
        layout: p.dotLayout,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [p.dotDensity, p.minLatitude, p.dotLayout],
  );
  useDispose(dots);
  useEffect(() => {
    const u = dots.material.uniforms;
    u.uColor.value.set(p.pal.dots);
    u.uSize.value = p.dotSize;
    u.uShadow.value = p.pal.shadow;
    u.uSquare.value = p.dotShape === "square" ? 1 : 0;
  }, [dots, p.pal.dots, p.dotSize, p.pal.shadow, p.dotShape]);
  const backDots = useMemo(() => createBackDots(dots, { color: p.pal.dots, opacity: p.backsideOpacity }), [dots]);
  useEffect(() => () => backDots.material.dispose(), [backDots]); // geometry belongs to `dots`
  useEffect(() => {
    backDots.material.uniforms.uColor.value.set(p.pal.dots);
    backDots.material.uniforms.uOpacity.value = p.backsideOpacity;
  }, [backDots, p.pal.dots, p.backsideOpacity]);
  const inv = useMemo(() => new Matrix4(), []);
  const heatKey = JSON.stringify([p.heatPoints, p.heatRadius, p.heatScale]);
  useEffect(() => {
    setDotHeat(dots, p.heatPoints, p.heatRadius, p.heatScale);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dots, heatKey]);
  const heatColorKey = p.heatColors.join();
  useEffect(() => {
    setDotHeatColors(dots, p.heatColors);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dots, heatColorKey]);

  const body = useMemo(
    () => createBody({ color: p.pal.body, opacity: p.pal.bodyOpacity, rim: p.pal.rim, rimStrength: p.pal.rimStrength }),
    [p.pal],
  );
  useDispose(body);
  const atmo = useMemo(() => createAtmosphere({ color: p.pal.atmosphere, opacity: p.pal.atmosphereOpacity }), [p.pal]);
  useDispose(atmo);
  const grid = useMemo(
    () => createGraticule({ step: p.graticuleStep, color: p.pal.graticule, opacity: p.pal.graticuleOpacity }),
    [p.graticuleStep, p.pal],
  );
  useDispose(grid);

  const byId = useMemo(() => new Map(p.markers.map((m) => [m.id, m])), [p.markers]);
  const arcKey = JSON.stringify([p.arcs, p.markers.map((m) => [m.id, m.latitude, m.longitude]), p.accent]);
  const arcs = useMemo(() => {
    const input = p.arcs.flatMap((a) => {
      const A = byId.get(a.from),
        B = byId.get(a.to);
      if (!A || !B || A === B) return [];
      return [
        {
          from: latLonToVector3(A.latitude, A.longitude),
          to: latLonToVector3(B.latitude, B.longitude),
          color: a.color ?? p.accent,
          animated: a.animated ?? true,
          speed: a.speed ?? 1,
          lift: a.lift ?? 1,
          opacity: a.opacity ?? 0.75,
          showHidden: a.showHidden ?? true,
          width: a.width ?? 1,
        },
      ];
    });
    return input.length ? createArcs(input) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arcKey]);
  useEffect(() => () => arcs?.dispose(), [arcs]);
  useEffect(() => {
    arcs?.setResolution(size.width * dpr, size.height * dpr, dpr, p.arcWidth);
  }, [arcs, size.width, size.height, dpr, p.arcWidth]);
  useEffect(() => arcs?.setVisibility(p.arcVisibility), [arcs, p.arcVisibility]);
  const front = useMemo<FrontState>(() => ({ id: null }), []);

  // overlay anchors in globe space (badges sit just above the surface)
  const markerTargets = useMemo(() => new Map<string, MarkerTarget>(), []);
  const calloutTargets = useMemo(() => new Map<string, CalloutTarget>(), []);
  const anchorOf = useMemo(() => {
    const m = new Map<string, Vector3>();
    for (const mk of p.markers) m.set(mk.id, latLonToVector3(mk.latitude, mk.longitude, 1.01));
    return m;
  }, [p.markers]);

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const dist = p.fitRadius / (Math.tan((FOV * Math.PI) / 360) * Math.min(1, aspect));
    camera.position.set(0, 0, dist);
    camera.near = Math.max(0.01, dist - 3);
    camera.far = dist + 3;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    const vp = viewportScale(size.height, dpr, FOV);
    dots.material.uniforms.uViewport.value = vp;
  }, [camera, size.width, size.height, dpr, p.fitRadius, dots]);

  const light = useMemo(() => new Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const m = p.motion;
    m.update(dt);
    fade.current = Math.min(1, fade.current + dt / 0.9);
    const f = fade.current;
    heat.current += ((p.heatmap ? 1 : 0) - heat.current) * (1 - Math.exp(-dt * 5)); // cross-fade on toggle
    dots.material.uniforms.uHeatOn.value = heat.current;
    if (spin.current) spin.current.rotation.y = m.yaw;
    if (tiltGroup.current) tiltGroup.current.rotation.set(p.tilt * DEG, 0, -p.roll * DEG);
    if (parallaxGroup.current) {
      parallaxGroup.current.rotation.x = m.tiltX;
      parallaxGroup.current.rotation.y = m.tiltY;
    }
    // light leans toward the pointer a little, so the lit side follows the cursor
    light.copy(BASE_LIGHT);
    light.x += m.px * 0.45;
    light.y -= m.py * 0.35;
    dots.material.uniforms.uLight.value.copy(light.normalize());
    dots.material.uniforms.uFade.value = f;
    body.material.uniforms.uFade.value = f;
    atmo.material.uniforms.uFade.value = f;
    grid.material.uniforms.uFade.value = f;
    arcsOn.current += ((p.showArcs ? 1 : 0) - arcsOn.current) * (1 - Math.exp(-dt * 9));
    arcs?.update(dt, f * arcsOn.current);

    const g = spin.current;
    if (!g) return;
    // camera position in globe space, for the far-side dots' "land in front?" test
    g.updateWorldMatrix(true, false);
    backDots.material.uniforms.uCam.value.copy(camera.position).applyMatrix4(inv.copy(g.matrixWorld).invert());
    backDots.material.uniforms.uFade.value = f;
    for (const mk of p.markers) {
      const el = p.markerEls.current.get(mk.id);
      if (el) markerTargets.set(mk.id, { el, local: anchorOf.get(mk.id)! });
      else markerTargets.delete(mk.id);
    }
    for (const id of markerTargets.keys()) if (!p.markerEls.current.has(id)) markerTargets.delete(id);
    for (const co of p.callouts) {
      const el = p.calloutEls.current.get(co.id);
      if (!el) {
        calloutTargets.delete(co.id);
        continue;
      }
      const a = co.anchor;
      const prev = calloutTargets.get(co.id);
      calloutTargets.set(co.id, {
        id: co.id,
        el,
        local: "marker" in a ? (anchorOf.get(a.marker) ?? null) : null,
        offset: "marker" in a ? (a.offset ?? [28, -20]) : [0, 0],
        depth: co.depth ?? 1,
        vis: prev?.el === el ? prev.vis : 0,
      });
    }
    for (const id of calloutTargets.keys()) if (!p.calloutEls.current.has(id)) calloutTargets.delete(id);
    g.updateWorldMatrix(true, false);
    updateOverlays(
      markerTargets.values(),
      calloutTargets.values(),
      g,
      camera,
      size.width,
      size.height,
      m.px * p.parallaxShift,
      m.py * p.parallaxShift,
      f,
      { mode: p.calloutMode, front, dt },
    );
  });

  return (
    <group ref={parallaxGroup}>
      <group ref={tiltGroup}>
        <group ref={spin}>
          <primitive object={body} />
          {p.showGraticule && <primitive object={grid} />}
          {p.showBackside && <primitive object={backDots} />}
          <primitive object={dots} />
          {arcs && <primitive object={arcs.group} />}
        </group>
      </group>
      {p.showAtmosphere && <primitive object={atmo} />}
    </group>
  );
}
