import { type ReactNode, useRef, useState } from "react";
import { TbMaximize, TbPlayerPause, TbPlayerPlay, TbRefresh } from "react-icons/tb";
import { ContourLines } from "@/components/ui/kolam/contour-lines";
import { Starfield } from "@/components/ui/kolam/starfield";
import { Button } from "@/components/ui/kolam/button";
import { GlyphClock } from "@/components/ui/kolam/glyph-clock";
import { Input } from "@/components/ui/kolam/input";
import { KolamPattern } from "@/components/ui/kolam/kolam-pattern";
import { LiquidGradient } from "@/components/ui/kolam/liquid-gradient";
import { MatrixRain } from "@/components/ui/kolam/matrix-rain";
import { Select } from "@/components/ui/kolam/select";
import { Slider } from "@/components/ui/kolam/slider";
import { Switch } from "@/components/ui/kolam/switch";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";

const RAIN_SETS = [
  { value: "katakana", label: "Katakana and numbers" },
  { value: "binary", label: "Binary" },
  { value: "hex", label: "Hexadecimal" },
  { value: "letters", label: "Letters and symbols" },
  { value: "அஆஇஈஉஊஎஏஐஒஓகஙசஞடணதநபமயரலவழளறனகாகிகீகுகூகெகேகைகொகோ", label: "Tamil, as custom text" },
];
const RAIN_COLORS = [
  { value: "", label: "Green" },
  { value: "#d97706", label: "Amber" },
  { value: "#3b82f6", label: "Blue" },
  { value: "#e5484d", label: "Red" },
];

function MatrixRainDemo() {
  const box = useRef<HTMLDivElement>(null);
  const [characters, setCharacters] = useState("katakana");
  const [color, setColor] = useState("");
  const [speed, setSpeed] = useState(1);
  const [size, setSize] = useState(16);
  const [head, setHead] = useState(true);
  const [paused, setPaused] = useState(false);
  return (
    <div className="grid w-full gap-5">
      <div ref={box} className="h-80 overflow-hidden rounded-xl border border-border">
        <MatrixRain
          characters={characters}
          color={color || undefined}
          speed={speed}
          size={size}
          head={head}
          paused={paused}
          className="h-full"
        />
      </div>
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <Select label="Characters" options={RAIN_SETS} value={characters} onValueChange={setCharacters} />
        <Select label="Color" options={RAIN_COLORS} value={color} onValueChange={setColor} />
        <Slider label="Speed" value={speed} onValueChange={setSpeed} min={0.2} max={3} step={0.1} />
        <Slider label="Size" value={size} onValueChange={setSize} min={10} max={36} format={(n) => `${n}px`} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Switch label="Bright leading character" checked={head} onCheckedChange={setHead} />
        <Button variant="secondary" size="sm" className="ms-auto" onClick={() => setPaused(!paused)}>
          {paused ? <TbPlayerPlay /> : <TbPlayerPause />}
          {paused ? "Play" : "Pause"}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => void box.current?.requestFullscreen?.()}>
          <TbMaximize />
          Full screen
        </Button>
      </div>
    </div>
  );
}

const LIQUIDS: Record<string, string[]> = {
  ember: ["#f4511a", "#8657d6", "#2a1130", "#f4511a", "#c2558f"],
  sage: ["#a9b26a", "#8f9a92", "#d98a5b", "#9a968c"],
  citrus: ["#ff5a0a", "#b4c23c", "#8f8c80", "#f7a13a"],
  jungle: ["#f0641e", "#12c993", "#101418", "#f0641e", "#c9a452"],
};

function LiquidGradientDemo() {
  const [palette, setPalette] = useState("ember");
  const [speed, setSpeed] = useState(1);
  const [grain, setGrain] = useState(0.1);
  return (
    <div className="grid w-full gap-5">
      <div className="relative grid h-80 place-items-center overflow-hidden rounded-xl">
        <LiquidGradient colors={LIQUIDS[palette]} speed={speed} grain={grain} className="absolute inset-0 h-full" />
        <p className="relative text-5xl font-semibold tracking-tight text-white">Liquid gradient</p>
      </div>
      <ToggleGroup
        label="Colors"
        className="justify-self-center"
        value={[palette]}
        onValueChange={(v) => v[0] && setPalette(v[0])}
        options={[
          { value: "ember", label: "Ember" },
          { value: "sage", label: "Sage" },
          { value: "citrus", label: "Citrus" },
          { value: "jungle", label: "Jungle" },
        ]}
      />
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <Slider label="Speed" value={speed} onValueChange={setSpeed} min={0} max={4} step={0.1} />
        <Slider label="Grain" value={grain} onValueChange={setGrain} min={0} max={0.3} step={0.01} />
      </div>
    </div>
  );
}

function GlyphClockDemo() {
  const [size, setSize] = useState(30);
  const [dim, setDim] = useState(0.35);
  const [value, setValue] = useState("");
  return (
    <div className="grid w-full gap-5">
      <GlyphClock size={size} dim={dim} value={value} className="h-80 rounded-xl" />
      <div className="grid items-end gap-x-6 gap-y-4 sm:grid-cols-3">
        <Slider label="Size" value={size} onValueChange={setSize} min={16} max={90} format={(n) => `${n}px`} />
        <Slider label="Unlit strokes" value={dim} onValueChange={setDim} min={0} max={0.6} step={0.05} />
        <Input
          aria-label="Digits to show in place of the time"
          placeholder="Or type digits"
          inputMode="numeric"
          maxLength={12}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>
    </div>
  );
}

const FLOORS: Record<string, { color?: string; background?: string }> = {
  "Red oxide": {},
  Indigo: { color: "#eef1ff", background: "#27306b" },
  Leaf: { color: "#f4f7e4", background: "#2f5a3c" },
  Rice: { color: "#a3392a", background: "#fbf3e6" },
};

function KolamPatternDemo() {
  const box = useRef<HTMLDivElement>(null);
  const [seed, setSeed] = useState(1);
  const [floor, setFloor] = useState("Red oxide");
  const [size, setSize] = useState(40);
  const [density, setDensity] = useState(0.7);
  const [duration, setDuration] = useState(8);
  const [repeat, setRepeat] = useState(true);
  const [paused, setPaused] = useState(false);
  return (
    <div className="grid w-full gap-5">
      <div ref={box} className="h-80 overflow-hidden rounded-xl">
        <KolamPattern
          {...FLOORS[floor]}
          seed={seed}
          size={size}
          density={density}
          duration={duration}
          repeat={repeat}
          paused={paused}
          className="h-full"
        />
      </div>
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <Select
          label="Floor"
          options={Object.keys(FLOORS).map((name) => ({ value: name, label: name }))}
          value={floor}
          onValueChange={setFloor}
        />
        <Slider label="Dot spacing" value={size} onValueChange={setSize} min={24} max={80} format={(n) => `${n}px`} />
        <Slider label="Joined dots" value={density} onValueChange={setDensity} min={0} max={1} step={0.05} />
        <Slider label="Drawing time" value={duration} onValueChange={setDuration} min={2} max={20} format={(n) => `${n}s`} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Switch label="Draw another when done" checked={repeat} onCheckedChange={setRepeat} />
        {/* Far apart, so it never lands on a pattern that the repeat has just shown. */}
        <Button variant="secondary" size="sm" className="ms-auto" onClick={() => setSeed(seed + 1000)}>
          <TbRefresh />
          New pattern
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setPaused(!paused)}>
          {paused ? <TbPlayerPlay /> : <TbPlayerPause />}
          {paused ? "Play" : "Pause"}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => void box.current?.requestFullscreen?.()}>
          <TbMaximize />
          Full screen
        </Button>
      </div>
    </div>
  );
}

function StarfieldDemo() {
  const [speed, setSpeed] = useState(1);
  const [count, setCount] = useState(260);
  return (
    <div className="grid w-full gap-5">
      <div className="relative grid h-80 place-items-center overflow-hidden rounded-xl">
        <Starfield speed={speed} count={count} className="absolute inset-0 h-full" />
        <p className="relative text-4xl font-semibold tracking-tight text-white">Clear skies tonight</p>
      </div>
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <Slider label="Speed" value={speed} onValueChange={setSpeed} min={0} max={14} step={0.5} />
        <Slider label="Stars" value={count} onValueChange={setCount} min={60} max={800} step={20} />
      </div>
    </div>
  );
}

function ContourDemo() {
  const [levels, setLevels] = useState(11);
  const [scale, setScale] = useState(1);
  const [seed, setSeed] = useState(1);
  return (
    <div className="grid w-full gap-5">
      <ContourLines levels={levels} scale={scale} seed={seed} className="h-80 rounded-xl" />
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <Slider label="Lines" value={levels} onValueChange={setLevels} min={4} max={24} />
        <Slider label="Width of the hills" value={scale} onValueChange={setScale} min={0.5} max={2} step={0.1} />
      </div>
      <Button variant="secondary" size="sm" className="justify-self-end" onClick={() => setSeed(seed + 1)}>
        <TbRefresh />
        New hills
      </Button>
    </div>
  );
}

const demos: Record<string, ReactNode> = {
  "kolam-pattern": <KolamPatternDemo />,

  "matrix-rain": <MatrixRainDemo />,

  "liquid-gradient": <LiquidGradientDemo />,

  "glyph-clock": <GlyphClockDemo />,

  starfield: <StarfieldDemo />,

  "contour-lines": <ContourDemo />,
};

export default demos;
