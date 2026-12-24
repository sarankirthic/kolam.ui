import { type ReactNode, useRef, useState } from "react";
import { TbMaximize, TbPlayerPause, TbPlayerPlay } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { GlyphClock } from "@/components/ui/kolam/glyph-clock";
import { Input } from "@/components/ui/kolam/input";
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

const demos: Record<string, ReactNode> = {
  "matrix-rain": <MatrixRainDemo />,

  "liquid-gradient": <LiquidGradientDemo />,

  "glyph-clock": <GlyphClockDemo />,
};

export default demos;
