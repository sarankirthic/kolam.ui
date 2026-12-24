import type { CSSProperties, ReactNode } from "react";

export type RegionIconName =
  | "user"
  | "database"
  | "server"
  | "cloud"
  | "globe"
  | "shield"
  | "bolt"
  | "pipeline"
  | "warehouse"
  | "monitor"
  | "dashboard";

/** A round icon badge pinned to a point on the globe. */
export interface RegionMarker {
  id: string;
  latitude: number;
  longitude: number;
  /** Built-in icon name, or any React node. Default "user". */
  icon?: RegionIconName | ReactNode;
  /** "outline": dark disc + accent ring; "filled": solid accent disc with a halo. */
  variant?: "outline" | "filled";
  color?: string;
  /** Accessible name / tooltip. */
  label?: string;
  /** Badge diameter in px. Default 36 (filled 40). */
  size?: number;
}

/** A thin arc between two markers. */
export interface RegionArc {
  id: string;
  from: string;
  to: string;
  color?: string;
  /** A glow travels along the arc. Default true. */
  animated?: boolean;
  /** Travel speed multiplier. Default 1. */
  speed?: number;
  /** Arc height multiplier. Default 1. */
  lift?: number;
  /** Line opacity 0–1. Default 0.75. */
  opacity?: number;
  /** Show the part hidden behind the globe as a faint dashed line. Default true. */
  showHidden?: boolean;
  /** Width multiplier for this arc (× `arcWidth`). Default 1. */
  width?: number;
}

export type CalloutAnchor =
  /** Follows a marker as the globe turns; offset in px from the marker. */
  | { marker: string; offset?: [number, number] }
  /** Fixed beside the globe. `top` is any CSS length (default "40%"). */
  | { side: "left" | "right"; top?: string; inset?: string };

/** A dashed-border stat card floating over the globe. */
export interface RegionCallout {
  id: string;
  /** Accent headline, e.g. "3.2× faster". */
  title?: ReactNode;
  body: ReactNode;
  anchor: CalloutAnchor;
  /** Parallax depth: 0 = moves with the globe, 1 = default float, 2 = floats twice as much. */
  depth?: number;
  /** Card width in px. Default 200. */
  width?: number;
}

/** A city (or any point) that warms the heatmap, e.g. users or requests there. */
export interface RegionHeatPoint {
  latitude: number;
  longitude: number;
  /** Relative intensity, ~0–1. Overlapping points add up and saturate. */
  value: number;
  /** Spread radius in degrees. Default `heatRadius`. */
  radius?: number;
}

export type RegionBackground = "transparent" | "white";
export type RegionTone = "auto" | "light" | "dark";

export interface GlobeHandle {
  pause(): void;
  resume(): void;
  /** Turn so the coordinate faces the viewer. */
  focusOn(latitude: number, longitude: number): void;
}

export interface GlobeProps {
  width?: number | string;
  height?: number | string;
  className?: string;
  style?: CSSProperties;

  /** Container background. Default "transparent" (inherits the page). */
  background?: RegionBackground;
  /** Any CSS background; overrides `background`. */
  backgroundColor?: string;
  transparent?: boolean;
  /** "auto": dark palette on dark `backgroundColor`, light otherwise. */
  tone?: RegionTone;
  /** Accent for markers, arcs and callouts. Default "#ff5a1f". */
  accentColor?: string;
  /** Land dot colour. Default: accent. */
  dotColor?: string;

  /** Points on the full sphere before land masking. Default 70000. */
  dotDensity?: number;
  /** Dot diameter in globe radii. Default 0.0095. */
  dotSize?: number;
  /** "round" dots (default) or "square" tiles (pixel look; pair with dotLayout "grid", ~46000 density, 0.0115 size). */
  dotShape?: "square" | "round";
  /** "fibonacci": an even spiral (default). "grid": tiles in latitude rows. */
  dotLayout?: "grid" | "fibonacci";
  /** Show the far side's land faintly through the oceans. Default true. */
  showBackside?: boolean;
  /** Strength of the far-side land, 0–1. Default 0.3 (reads as faint once dimmed for depth). */
  backsideOpacity?: number;
  /** Faint latitude/longitude lines. Default true. */
  showGraticule?: boolean;
  /** Degrees between graticule lines. Default 20. */
  graticuleStep?: number;
  showAtmosphere?: boolean;
  /** Hide land below this latitude. Default -60. */
  minLatitude?: number;

  /** Radians per second. Default 0.04 (slow drift). */
  rotationSpeed?: number;
  autoRotate?: boolean;
  /** Longitude facing the viewer on mount. Default -40. */
  initialLongitude?: number;
  /** Pitch toward the viewer, degrees: how much you look down on the globe. Default 24. */
  tilt?: number;
  /** Sideways roll of the axis, degrees (positive leans the north pole right). Default 16. */
  roll?: number;

  /** Drag left/right to spin the globe (vertical axis only). Default true. */
  draggable?: boolean;
  /** ms after a drag before the slow drift resumes. Default 1500. */
  resumeDelay?: number;
  /** Parallax axes: "x" follows horizontal pointer movement only (default), "xy" tilts both ways. */
  parallaxAxes?: "x" | "xy";
  /** Pointer parallax on/off. Default true. Off under prefers-reduced-motion. */
  parallax?: boolean;
  /** Max globe tilt toward the pointer, degrees. Default 8. */
  parallaxTilt?: number;
  /** Max callout drift, px (scaled by each callout's depth). Default 14. */
  parallaxShift?: number;
  /** Where pointer movement is tracked. Default "container". */
  pointerTarget?: "container" | "window";
  /** Easing speed for the parallax (higher = snappier). Default 4. */
  parallaxEase?: number;

  markers?: RegionMarker[];
  arcs?: RegionArc[];
  /** Optional floating stat cards. None by default. */
  callouts?: RegionCallout[];
  /**
   * "front" (default): of the cards pinned to markers, only the one whose marker faces you most is shown;
   * it fades + slides in, and out as that region turns away. "all": every card shows while its marker is visible.
   * Side-anchored cards always show.
   */
  calloutMode?: "front" | "all";

  /** Show the arcs. They fade when switched. Default true. */
  showArcs?: boolean;
  /** Show the marker badges. Arcs stay either way. Default true. */
  showMarkers?: boolean;
  /** Show the floating cards. Default true. */
  showCallouts?: boolean;

  /** Arc line width in CSS px. Default 2.2. */
  arcWidth?: number;
  /**
   * "front" (default): arcs fade out as they turn away from you (like the markers) and nothing is drawn behind the globe.
   * "through": arcs stay visible over the horizon, and their hidden part shows as faint dashes through the globe.
   */
  arcVisibility?: "front" | "through";

  /** City data for the heatmap. */
  heatPoints?: RegionHeatPoint[];
  /** Colour land dots by heat. Default: on when `heatPoints` is non-empty. Cross-fades when toggled. */
  heatmap?: boolean;
  /** Default spread radius around each point, degrees. Default 9. */
  heatRadius?: number;
  /** Multiplier for point values. Default 1. */
  heatScale?: number;
  /** Low → mid → high. Default: peach → orange → #fd190d (light), dim red → orange → #fd190d (dark). */
  heatColors?: [string, string, string];

  /** Globe size relative to auto-fit. Default 1. */
  scale?: number;
  maxDpr?: number;
  fallback?: ReactNode;
  ariaLabel?: string;
}
