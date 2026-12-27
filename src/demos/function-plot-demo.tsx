import { useCallback, useRef, useState } from "react";
import { TbPlayerPause, TbPlayerPlay } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { type Curve, FunctionPlot } from "@/components/ui/kolam/function-plot";

const LENGTH = 16;
const SPEED = 2;

function sample(id: string, label: string, color: string, y: (x: number) => number): Curve {
  const points = new Float32Array(3200);
  for (let i = 0; i < 1600; i++) {
    points[i * 2] = (i / 1599) * LENGTH;
    points[i * 2 + 1] = y(points[i * 2]);
  }
  return { id, label, color, points };
}

const tune = [12, 12, 14, 16, 19, 16, 14, 12];
const low = [-12, -15, -10, -17];
const curves = [
  // Each note starts high and settles. The gap is a rest.
  sample("melody", "Melody", "var(--chart-4)", (x) =>
    x >= 11 && x < 12 ? NaN : tune[Math.floor(x / 2) % 8] + 5 * Math.exp(-14 * (x % 2)) + 0.3 * Math.sin(12 * Math.PI * x),
  ),
  sample("pulse", "Pulse", "var(--chart-3)", (x) => (Math.cos(Math.PI * x) < 0 ? 5 : 3)),
  sample("bass", "Bass", "var(--chart-1)", (x) => low[Math.floor(x / 4) % 4] + 8 * Math.exp(-10 * (x % 4))),
  sample("swell", "Swell", "var(--chart-8)", (x) => (x >= 8 && x <= 12 ? 40 * ((x - 8) / 4) ** 3 - 20 : NaN)),
];

export default function FunctionPlotDemo() {
  const [playing, setPlaying] = useState(false);
  // Where it stood when it last started or stopped.
  const from = useRef({ x: 6.4, time: 0 });
  const running = useRef(false);
  const at = useCallback(
    () => (from.current.x + (running.current ? ((performance.now() - from.current.time) / 1000) * SPEED : 0)) % LENGTH,
    [],
  );
  const toggle = () => {
    from.current = { x: at(), time: performance.now() };
    running.current = !playing;
    setPlaying(!playing);
  };
  return (
    <div className="grid w-full max-w-2xl gap-4">
      <FunctionPlot label="Four parts of a tune" curves={curves} from={0} to={LENGTH} min={-24} max={26} at={at} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
        <Button size="sm" variant="secondary" onClick={toggle}>
          {playing ? <TbPlayerPause /> : <TbPlayerPlay />}
          {playing ? "Pause" : "Play"}
        </Button>
        {curves.map((c) => (
          <span key={c.id} className="flex items-center gap-2">
            <span className="size-2 rounded-full" style={{ background: c.color }} />
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}
