import { useState } from "react";
import { Globe } from "@/components/ui/kolam/globe";
import { Switch } from "@/components/ui/kolam/switch";
import { useTheme } from "@/layout/theme";
import { ARCS, CALLOUTS, CITY_HEAT, MARKERS } from "./globe-data";

/* Badges a little smaller than the defaults, to suit this size. */
const markers = MARKERS.map((m) => ({ ...m, size: m.variant === "filled" ? 28 : 24 }));

/* Loaded only when its page opens, because it brings in three.js. */
export default function GlobeDemo() {
  const { theme } = useTheme();
  const [parallax, setParallax] = useState(true);
  const [heat, setHeat] = useState(true);
  const [arcs, setArcs] = useState(true);
  const [nodes, setNodes] = useState(true);
  const [bubbles, setBubbles] = useState(true);
  return (
    <div className="grid w-full justify-items-center gap-5">
      <Globe
        height="clamp(19rem, 46dvh, 40rem)"
        tone={theme === "dark" ? "dark" : "light"}
        markers={markers}
        arcs={ARCS}
        callouts={CALLOUTS}
        heatPoints={CITY_HEAT}
        heatmap={heat}
        parallax={parallax}
        showArcs={arcs}
        showMarkers={nodes}
        showCallouts={bubbles}
        ariaLabel="Globe with five data regions linked to a main warehouse in US East. Sample data."
      />
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
        <Switch label="Arcs" checked={arcs} onCheckedChange={setArcs} />
        <Switch label="Nodes" checked={nodes} onCheckedChange={setNodes} />
        <Switch label="Text bubbles" checked={bubbles} onCheckedChange={setBubbles} />
        <Switch label="Follow pointer" checked={parallax} onCheckedChange={setParallax} />
        <Switch label="Heat" checked={heat} onCheckedChange={setHeat} />
      </div>
    </div>
  );
}
