"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import { Scene } from "./Scene";
import { MotionController } from "./core/motion";
import { ICONS } from "./core/icons";
import { injectGlobeCss } from "./core/styles";
import { DEG, cssSize, isWebGLAvailable, palette, resolveSurface, yawForLongitude } from "./utils";
import type { RegionCallout, GlobeHandle, GlobeProps, RegionIconName, RegionMarker } from "./types";

const NONE: never[] = [];

export const Globe = forwardRef<GlobeHandle, GlobeProps>(function Globe(props, ref) {
  const {
    width = "100%",
    height = "100%",
    className,
    style,
    tone = "auto",
    accentColor = "#ff5a1f",
    dotColor,
    dotDensity = 70000,
    dotSize = 0.0095,
    showGraticule = true,
    graticuleStep = 20,
    showAtmosphere = true,
    minLatitude = -60,
    rotationSpeed = 0.04,
    autoRotate = true,
    initialLongitude = -40,
    tilt = 24,
    roll = 16,
    dotShape = "round",
    dotLayout = "fibonacci",
    showBackside = true,
    backsideOpacity = 0.3,
    parallax = true,
    parallaxTilt = 8,
    parallaxShift = 14,
    pointerTarget = "container",
    parallaxEase = 4,
    parallaxAxes = "x",
    draggable = true,
    resumeDelay = 1500,
    markers = NONE,
    arcs = NONE,
    callouts = NONE,
    heatPoints = NONE,
    heatmap,
    heatRadius = 9,
    heatScale = 1,
    heatColors,
    calloutMode = "front",
    showArcs = true,
    showMarkers = true,
    showCallouts = true,
    arcWidth = 2.2,
    arcVisibility = "front",
    scale = 1,
    maxDpr = 2,
    fallback,
    ariaLabel = "Globe showing connected regions",
  } = props;

  useEffect(injectGlobeCss, []);
  const surface = resolveSurface(props, tone);
  const pal = useMemo(() => palette(surface.tone, accentColor, dotColor), [surface.tone, accentColor, dotColor]);

  const [webgl, setWebgl] = useState<boolean | null>(null);
  useEffect(() => setWebgl(isWebGLAvailable()), []);

  const container = useRef<HTMLDivElement>(null);
  const markerEls = useRef(new Map<string, HTMLElement>());
  const calloutEls = useRef(new Map<string, HTMLElement>());

  const motion = useMemo(
    () =>
      new MotionController(yawForLongitude(initialLongitude), {
        speed: rotationSpeed,
        autoRotate,
        parallax,
        tilt: parallaxTilt * DEG,
        ease: parallaxEase,
        axes: parallaxAxes,
        draggable,
        resumeDelay,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => {
    motion.setOptions({
      speed: rotationSpeed,
      autoRotate,
      parallax,
      tilt: parallaxTilt * DEG,
      ease: parallaxEase,
      axes: parallaxAxes,
      draggable,
      resumeDelay,
    });
  }, [motion, rotationSpeed, autoRotate, parallax, parallaxTilt, parallaxEase, parallaxAxes, draggable, resumeDelay]);
  useEffect(() => {
    if (!container.current) return;
    return motion.attach(container.current, pointerTarget);
  }, [motion, pointerTarget]);

  useImperativeHandle(
    ref,
    () => ({
      pause: () => motion.pause(),
      resume: () => motion.resume(),
      focusOn: (_lat: number, lon: number) => motion.focusYaw(yawForLongitude(lon)),
    }),
    [motion],
  );

  const reg = useCallback(
    (map: Map<string, HTMLElement>, id: string) => (el: HTMLElement | null) => {
      if (el) map.set(id, el);
      else map.delete(id);
    },
    [],
  );

  // fit the sphere plus room for the atmosphere, the parallax tilt and arcs climbing over the horizon
  const fitRadius = (arcs.length ? 1.34 : 1.22) / Math.max(0.2, scale);

  const box: CSSProperties = {
    position: "relative",
    zIndex: 0, // contains the marker/callout layer's z-index:100-300 so it can't outrank portaled overlays (dialogs, menus)
    width: cssSize(width, "100%"),
    height: cssSize(height, "100%"),
    background: surface.css, // the canvas itself is always transparent
    overflow: "hidden",
    ...style,
  };

  return (
    <div ref={container} className={className} style={box} role="img" aria-label={ariaLabel}>
      {webgl === false ? (
        (fallback ?? null)
      ) : webgl ? (
        <>
          <Canvas
            flat
            dpr={[1, maxDpr]}
            camera={{ fov: 30, position: [0, 0, 5], near: 0.1, far: 20 }}
            gl={{ alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" }}
            style={{ position: "absolute", inset: 0, background: "transparent" }}
            onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
          >
            <Scene
              motion={motion}
              pal={pal}
              accent={accentColor}
              dotDensity={dotDensity}
              dotSize={dotSize}
              minLatitude={minLatitude}
              showGraticule={showGraticule}
              graticuleStep={graticuleStep}
              showAtmosphere={showAtmosphere}
              tilt={tilt}
              roll={roll}
              dotShape={dotShape}
              dotLayout={dotLayout}
              parallaxShift={parallaxShift}
              fitRadius={fitRadius}
              markers={markers}
              arcs={arcs}
              callouts={callouts}
              markerEls={markerEls}
              calloutEls={calloutEls}
              heatPoints={heatPoints}
              heatmap={heatmap ?? heatPoints.length > 0}
              heatRadius={heatRadius}
              heatScale={heatScale}
              heatColors={heatColors ?? pal.heat}
              calloutMode={calloutMode}
              showArcs={showArcs}
              arcWidth={arcWidth}
              arcVisibility={arcVisibility}
              showBackside={showBackside}
              backsideOpacity={backsideOpacity}
            />
          </Canvas>
          <div className="rg-layer" aria-hidden>
            <div className="rg-group" data-hidden={!showMarkers || undefined}>
              {markers.map((m) => (
                <MarkerBadge
                  key={m.id}
                  marker={m}
                  accent={accentColor}
                  bg={pal.marker.outlineBg}
                  elRef={reg(markerEls.current, m.id)}
                />
              ))}
            </div>
            <div className="rg-group cards" data-hidden={!showCallouts || undefined}>
              {callouts.map((c) => (
                <CalloutCard
                  key={c.id}
                  callout={c}
                  accent={accentColor}
                  pal={pal}
                  elRef={reg(calloutEls.current, c.id)}
                />
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
});

// ---------------------------------------------------------------- overlays

export function RegionIcon({ name, size = 18 }: { name: RegionIconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {(ICONS[name] ?? ICONS.user).map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function MarkerBadge({
  marker,
  accent,
  bg,
  elRef,
}: {
  marker: RegionMarker;
  accent: string;
  bg: string;
  elRef: (el: HTMLElement | null) => void;
}) {
  const variant = marker.variant ?? "outline";
  const size = marker.size ?? (variant === "filled" ? 40 : 36);
  const icon: ReactNode =
    typeof marker.icon === "string" || marker.icon === undefined ? (
      <RegionIcon name={(marker.icon as RegionIconName) ?? "user"} />
    ) : (
      marker.icon
    );
  return (
    <div
      ref={elRef}
      className={`rg-marker ${variant}`}
      title={marker.label}
      style={{ "--s": `${size}px`, "--c": marker.color ?? accent, "--bg": bg } as CSSProperties}
    >
      {icon}
    </div>
  );
}

function CalloutCard({
  callout,
  accent,
  pal,
  elRef,
}: {
  callout: RegionCallout;
  accent: string;
  pal: ReturnType<typeof palette>;
  elRef: (el: HTMLElement | null) => void;
}) {
  const a = callout.anchor;
  const side = "side" in a;
  const cls = side ? `rg-card side ${a.side}` : "rg-card anchored";
  return (
    <div
      ref={elRef}
      className={cls}
      style={
        {
          "--w": `${callout.width ?? 200}px`,
          "--c": accent,
          "--bg": pal.card.bg,
          "--t": pal.card.text,
          ...(side ? { "--top": a.top ?? "40%", "--inset": a.inset ?? "6%" } : {}),
        } as CSSProperties
      }
    >
      <span className="rg-c1" />
      <span className="rg-c2" />
      {callout.title && <span className="rg-title">{callout.title}</span>}
      <span className="rg-body">{callout.body}</span>
    </div>
  );
}
