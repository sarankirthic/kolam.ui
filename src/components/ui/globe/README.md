# Globe

A standalone React + TypeScript component built on three.js and React Three Fiber. It draws a dotted 3D globe that tilts toward the pointer, with icon markers, thin glowing arcs and a heatmap of city data on the land dots. Optional dashed-border stat cards can float above it at their own parallax depth; none show by default.

It has no dependency on AnimatedGlobe. Copy `src/components/Globe/` into any React 18/19 app. Peer dependencies: `three`, `@react-three/fiber`, `react`, `react-dom`.

```bash
npm install
npm run dev
```

```tsx
import { Globe } from "./components/Globe";

<div style={{ height: 680 }}>
  <Globe
    backgroundColor="#141414"
    markers={[
      { id: "sf", latitude: 37.77, longitude: -122.42, icon: "user" },
      { id: "db", latitude: 39.04, longitude: -77.49, icon: "database", variant: "filled" },
    ]}
    arcs={[{ id: "a", from: "sf", to: "db" }]}
    heatPoints={[
      { latitude: 40.71, longitude: -74.01, value: 0.9 }, // New York
      { latitude: 28.61, longitude: 77.21, value: 0.85 }, // Delhi
    ]}
  />
</div>;
```

## Arcs and the far side

Arcs follow great circles between markers and lift higher the further apart their ends are. Short local hops hug the surface; long links, such as Singapore to US East, climb higher.

Arcs are drawn as screen-space ribbons, because WebGL lines are always 1 px. Each segment is a quad pushed sideways in the vertex shader, so `arcWidth` is in CSS pixels (default 2.2) and stays the same at any zoom, with soft edges. `width` on an arc multiplies it for that arc.

`arcVisibility` decides what happens when an arc turns away from you:

- **`"front"` (default):** an arc disappears when it's not in view. Each part of the arc fades by how much the ground beneath it faces the viewer, the same way the markers fade, so a link fades out as it heads over the far hemisphere, even where it's still above the horizon, and fades back in as it rotates into view. Nothing is drawn behind the globe.
- **`"through"`:** arcs stay solid over the horizon, and a second pass (`depthFunc = Greater`) draws the part hidden by the globe as faint, thinner dashes, with the travelling glow showing through. Set `showHidden: false` on an arc to skip its dashes.

## Front card only

With `calloutMode="front"` (the default), cards pinned to markers behave like region captions:

1. Each frame, the card whose marker faces the viewer most is chosen, but only if that marker faces you by at least 0.45 (about 63° from centre).
2. **Hysteresis:** a new card takes over only when it faces 0.06 more than the current one, so hovering between two regions doesn't make it flicker.
3. The chosen card fades in over about 0.4 s while sliding 12 px up into place. The previous card fades and slides out. When no region is close enough to the front, no card shows.

`calloutMode="all"` shows every pinned card while its marker is visible. Side-anchored cards always show in either mode.

## Mouse interaction: one axis

Everything moves around the vertical axis only:

- **Drag** left or right to spin the globe. It keeps spinning briefly after you let go, then the slow drift resumes after `resumeDelay` (1500 ms). Vertical drags are ignored, and the container uses `touch-action: pan-y`, so on touch screens a vertical swipe still scrolls the page while a sideways swipe spins the globe. `draggable={false}` turns dragging off.
- **Parallax** follows the pointer's horizontal position only, turning the globe up to `parallaxTilt` degrees toward it (`parallaxAxes="x"`, the default). `parallaxAxes="xy"` also tips it forward and back.

## How the pointer parallax works

1. The pointer position over the container (or the window, with `pointerTarget="window"`) is normalised to −1..1 on each axis. Touch moves are ignored, so scrolling on a phone doesn't wobble the globe.
2. Each frame, that position is eased toward its target (`parallaxEase`, default 4: higher is snappier). When the pointer leaves, it eases back to the centre.
3. The globe tilts up to `parallaxTilt` degrees (default 8) toward the pointer. Pointer X turns it around the vertical axis. With `parallaxAxes="xy"`, pointer Y also tips it forward or back. This happens on a group outside the slow spin, so the tilt and the rotation don't interfere.
4. The light leans the same way, so the lit side of the globe follows the cursor slightly.
5. Callout cards drift by `pointer × parallaxShift × depth` px (`parallaxShift` defaults to 14 px). A card with `depth: 1.4` floats further than one with `depth: 0.6`, which is what gives the layered look. Markers stay locked to their coordinates.
6. Under `prefers-reduced-motion`, parallax and rotation stay off.

## Tilt (and optional tiles)

The globe sits in a tilt group under the parallax group: it's pitched `tilt` degrees toward you (24°, so you look down on it a little) and rolled `roll` degrees sideways (16°). The slow spin and your drag still turn it around its own, now leaning, axis. Markers, arcs and cards follow automatically, because they're placed through the same transform.

By default the land is round dots in an even spiral. For a square-pixel look, use `dotShape="square"` and `dotLayout="grid"` (tiles in latitude rows, with columns that narrow toward the poles), ideally with `dotDensity={46000}` and `dotSize={0.0115}` so the tiles have gaps between them.

## Heatmap (city data)

Pass `heatPoints`, a list of `{ latitude, longitude, value, radius? }`, such as request volume per city. The land dots are then coloured by heat. The heatmap turns on automatically when `heatPoints` has entries, and `heatmap={false}` turns it off, cross-fading in about 0.5 s.

1. **Falloff:** each point adds `value × heatScale × exp(-angle² / radius²)` to every land dot, where `angle` is the dot's distance from the point over the sphere and `radius` is `point.radius` or `heatRadius` (default 9°).
2. **Combining:** the sum is soft-capped to 0–1 with `1 - exp(-1.6 × sum)`, so overlapping cities saturate instead of blowing out.
3. **Colour:** heat runs through a three-stop ramp: low → mid → high. On light backgrounds it goes from peach through orange to `#fd190d`. On dark backgrounds it goes from dim red through orange to `#fd190d`. The hottest cities are always that red. Set `heatColors` for your own stops. Hot dots are up to 45% bigger, and they show through the shaded side of the globe, so a hotspot stays readable wherever it is.
4. **Cost:** the heat is worked out once on the CPU (a few ms for about 19k dots) and stored per dot. It reruns only when `heatPoints`, `heatRadius` or `heatScale` change, so it adds nothing per frame.

Only city data feeds the heat. Markers and arcs don't add any.

## Props

| Prop | Default | |
| --- | --- | --- |
| `width`, `height` | `"100%"` | The globe fills its parent, so give the parent a height. |
| `background` | `"transparent"` | `"transparent"` or `"white"` |
| `backgroundColor` | | Any CSS background. Overrides `background`. |
| `transparent` | `false` | Forces a transparent container. The canvas itself is always transparent. |
| `tone` | `"auto"` | Picks the dark palette when `backgroundColor` is dark, light otherwise. |
| `accentColor` | `#ff5a1f` | Markers, arcs, cards |
| `dotColor` | accent | Land dots |
| `dotDensity` | `70000` | Points on the whole sphere before land masking |
| `dotSize` | `0.0095` | In globe radii, so it scales with the component |
| `dotShape` | `"round"` | `"round"` dots or `"square"` tiles (pixel look) |
| `dotLayout` | `"fibonacci"` | `"fibonacci"`: an even spiral. `"grid"`: tiles in latitude rows. |
| `showGraticule` / `graticuleStep` | `true` / `20` | Faint latitude/longitude lines |
| `showAtmosphere` | `true` | |
| `showArcs`, `showMarkers`, `showCallouts` | `true` | Fade the arcs, badges or cards out and back in. |
| `minLatitude` | `-60` | Hides Antarctica |
| `rotationSpeed` | `0.04` | Radians per second, a slow drift. Ramps up from 0 on mount. |
| `autoRotate` | `true` | |
| `initialLongitude` | `-40` | Faces the viewer on mount |
| `tilt` | `24` | Pitch toward the viewer in degrees (how much you look down on it) |
| `roll` | `16` | Sideways roll of the axis in degrees (positive leans the north pole right) |
| `draggable` | `true` | Drag left and right to spin (vertical axis only) |
| `resumeDelay` | `1500` | ms before the drift resumes after a drag |
| `parallax` | `true` | |
| `parallaxAxes` | `"x"` | `"x"` or `"xy"` |
| `parallaxTilt` | `8` | Degrees |
| `parallaxShift` | `14` | Px |
| `parallaxEase` | `4` | |
| `pointerTarget` | `"container"` | `"container"` or `"window"` |
| `markers`, `arcs` | `[]` | See below |
| `callouts` | `[]` | Optional stat cards |
| `arcWidth` | `2.2` | Arc width in CSS px |
| `arcVisibility` | `"front"` | `"front"`: arcs fade out when not in view. `"through"`: hidden parts show as dashes. |
| `calloutMode` | `"front"` | `"front"`: only the card for the region facing you. `"all"`: every visible card. |
| `heatPoints` | `[]` | City data for the heatmap |
| `heatmap` | on if `heatPoints` has entries | |
| `heatRadius` | `9` | Degrees |
| `heatScale` | `1` | Multiplier for point values |
| `heatColors` | theme ramp | `[low, mid, high]` |
| `scale` | `1` | Globe size relative to the auto-fit size |
| `maxDpr` | `2` | Caps device pixel ratio |
| `fallback` | | Shown without WebGL |
| `ariaLabel` | | |

The `ref` handle has `pause()`, `resume()` and `focusOn(lat, lon)`.

### Markers

`{ id, latitude, longitude, icon?, variant?, color?, label?, size? }`

- `icon` is a built-in name (`user`, `database`, `server`, `cloud`, `globe`, `shield`, `bolt`, `pipeline`, `warehouse`, `monitor`, `dashboard`) or any React node.
- `variant: "outline"` draws a dark disc with an accent ring. `"filled"` draws a solid accent disc with a halo.
- Markers fade out as they turn to the far side.

### Arcs

`{ id, from, to, color?, animated?, speed?, lift?, opacity?, showHidden?, width? }`

Arcs run between two marker ids. A glow travels along each one, with a bright head and a soft tail. All arcs together are one draw call.

### Callouts (optional)

`{ id, title?, body, anchor, depth?, width? }`

- `anchor: { side: "left" | "right", top?, inset? }` fixes the card beside the globe. Cards anchored this way hide on screens under 640 px wide.
- `anchor: { marker: "db", offset: [x, y] }` makes the card follow that marker as the globe turns.
- `depth` sets how far the card drifts with the pointer.

## Structure

```text
src/components/Globe/
  Globe.tsx   container, Canvas, marker badges, callout cards, ref handle
  Scene.tsx         R3F scene: groups (parallax → tilt → spin), per-frame updates
  core/scene.ts     framework-free builders: dots, body, atmosphere, graticule, arcs
  core/motion.ts    rotation + pointer parallax controller
  core/overlay.ts   projects markers and cards to screen, writing to the DOM directly
  core/icons.ts     icon paths
  core/styles.ts    overlay CSS (injected once)
  utils.ts, types.ts, landMask.ts, index.ts
```

It uses about 7 draw calls. Nothing in the animation loop updates React state.

## The DRE demo

`src/demo/demoData.ts` maps data reliability engineering onto the globe:

- **Five regional clusters:** US East, Europe, India, Southeast Asia and South America. Each has a source (database), a pipeline and a warehouse (filled badge), plus a monitor or a BI/ML consumer, with short local arcs following the flow from source to pipeline to warehouse to consumer.
- **Replication:** each regional warehouse replicates to the primary warehouse in US East. The India and Singapore links run over the far side, so they fade out while it's turned away.
- **One card per region**, pinned to its warehouse, each showing one metric: freshness SLA, quality checks passed, incidents caught early, or time to detect (MTTD).
- **Heat:** data volume by city.

All figures are made-up samples. Replace them with your own.
