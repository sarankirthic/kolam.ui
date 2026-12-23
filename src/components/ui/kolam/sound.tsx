"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Switch } from "@/components/ui/kolam/switch";
import { play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

/* Interface sounds made with Web Audio as they play, so there are no files to load. */

type Layer = {
  /** Seconds from the start of the sound. */
  at?: number;
  len: number;
  gain: number;
  attack?: number;
  /** Pitch in Hz. Leave it out for noise. */
  freq?: number;
  /** Pitch to slide to. */
  to?: number;
  wave?: OscillatorType;
  /** Overtones, as [times the pitch, loudness, share of the length]. */
  parts?: [ratio: number, gain: number, len: number][];
  filter?: [type: BiquadFilterType, freq: number, q: number, to?: number];
  /** Vibrato, as [times a second, depth in Hz]. */
  wobble?: [rate: number, depth: number];
};
/** `step` is a place in a list, so rows and digits climb a scale. */
type Cue = (step: number) => Layer[];

const climb = (scale: number[], step: number, base: number) => {
  const n = Math.max(0, step) % (scale.length * 2);
  return base * 2 ** ((scale[n % scale.length] + 12 * Math.floor(n / scale.length)) / 12);
};
const click = (at: number, gain: number, freq = 2600, len = 0.014): Layer => ({
  at,
  len,
  gain,
  attack: 0.001,
  filter: ["bandpass", freq, 1.2],
});

/* ---- Original: clean, short, synthetic ---- */

const major = [0, 2, 4, 7, 9];
const note = (freq: number, at = 0, len = 0.12, gain = 0.14, wave: OscillatorType = "sine"): Layer => ({
  at,
  len,
  gain,
  freq,
  wave,
});

const original = {
  tap: () => [{ freq: 620, to: 430, len: 0.05, gain: 0.16, attack: 0.002 }, click(0, 0.05)],
  select: (step) => [note(climb(major, step, 587), 0, 0.08, 0.12, "triangle"), click(0, 0.03)],
  destructive: () => [
    { freq: 190, to: 82, len: 0.2, gain: 0.34, attack: 0.003 },
    { len: 0.05, gain: 0.12, filter: ["lowpass", 700, 0.7] },
  ],
  toggleOn: () => [note(480, 0, 0.06), note(720, 0.055, 0.09)],
  toggleOff: () => [note(720, 0, 0.06), note(480, 0.055, 0.09)],
  open: () => [
    { freq: 262, to: 523, len: 0.22, gain: 0.13, attack: 0.03 },
    { len: 0.2, gain: 0.05, attack: 0.05, filter: ["bandpass", 500, 0.8, 2000] },
  ],
  close: () => [
    { freq: 523, to: 262, len: 0.18, gain: 0.13, attack: 0.015 },
    { len: 0.16, gain: 0.04, attack: 0.02, filter: ["bandpass", 2000, 0.8, 500] },
  ],
  swoosh: () => [{ len: 0.3, gain: 0.24, attack: 0.1, filter: ["bandpass", 400, 1, 3400] }],
  tick: () => [note(1900, 0, 0.022, 0.07)],
  sliderTick: (step) => [note(1300 + 45 * clamp(step, 0, 20), 0, 0.014, 0.035)],
  key: (step) => [note(climb(major, step, 698), 0, 0.09, 0.13, "triangle")],
  success: () => [note(659, 0, 0.14), note(988, 0.1, 0.26)],
  error: () => [note(330, 0, 0.15, 0.17, "triangle"), note(247, 0.13, 0.24, 0.17, "triangle")],
  warning: () => [note(587, 0, 0.1, 0.16, "triangle"), note(587, 0.15, 0.14, 0.16, "triangle")],
  copy: () => [click(0, 0.6, 3200, 0.018), click(0.06, 0.5, 2100, 0.018)],
  notification: () => [
    {
      freq: 880,
      len: 0.5,
      gain: 0.11,
      attack: 0.002,
      parts: [
        [1, 1, 1],
        [1.5, 0.6, 0.8],
        [3, 0.2, 0.4],
      ],
    },
  ],
  chirp: () => [{ freq: 1100, to: 1900, len: 0.07, gain: 0.1 }],
  command: () => [{ freq: 1900, to: 1100, len: 0.06, gain: 0.09 }, note(784, 0.05, 0.12, 0.12)],
  blocked: () => [
    { freq: 130, to: 110, len: 0.07, gain: 0.28, attack: 0.002 },
    { len: 0.03, gain: 0.08, filter: ["lowpass", 400, 0.7] },
  ],
  message: () => [note(880, 0, 0.08, 0.11), note(1175, 0.07, 0.18, 0.11)],
  remove: () => [note(480, 0, 0.06, 0.13), note(320, 0.05, 0.12, 0.13)],
} satisfies Record<string, Cue>;

/* ---- Desi India: the same cues on Indian instruments and street sounds ---- */

/** Raga Hamsadhwani: Sa Ri Ga Pa Ni. */
const raga = [0, 2, 4, 7, 11];
const SA = 523.25;

/** Tabla right-hand drum. Its overtones line up, which gives it a clear pitch. */
const tabla = (freq: number, at = 0, gain = 0.2, len = 0.22): Layer[] => [
  {
    at,
    len,
    gain,
    freq,
    attack: 0.001,
    parts: [
      [1, 1, 1],
      [2, 0.7, 0.7],
      [3, 0.45, 0.45],
      [4, 0.2, 0.3],
    ],
  },
  click(at, gain * 0.7, 3000, 0.012),
];
/** Tabla left-hand drum. The heel of the hand bends the note. */
const baya = (from: number, to: number, at = 0, gain = 0.36, len = 0.3): Layer[] => [
  { at, len, gain, freq: from, to, attack: 0.003 },
  { at, len: len * 0.6, gain: gain * 0.3, freq: from * 2, to: to * 2, attack: 0.003 },
];
const dhol = (at = 0, gain = 0.4): Layer[] => [
  { at, len: 0.28, gain, freq: 150, to: 62, attack: 0.002 },
  { at, len: 0.05, gain: gain * 0.5, attack: 0.001, filter: ["bandpass", 900, 0.8] },
];
/** Santoor: hammered pairs of strings, a hair out of tune. */
const santoor = (freq: number, at = 0, gain = 0.12, len = 0.5): Layer => ({
  at,
  len,
  gain,
  freq,
  attack: 0.001,
  parts: [
    [1, 1, 1],
    [1.004, 0.8, 0.9],
    [2.01, 0.5, 0.5],
    [3.03, 0.3, 0.3],
    [5.1, 0.15, 0.12],
  ],
});
/** Jal tarang: water bowls. */
const bowl = (freq: number, at = 0, gain = 0.15, len = 0.35): Layer => ({
  at,
  len,
  gain,
  freq,
  attack: 0.002,
  parts: [
    [1, 1, 1],
    [2.7, 0.25, 0.35],
    [5.2, 0.1, 0.15],
  ],
});
/** Manjira: small hand cymbals. */
const manjira = (at = 0, gain = 0.08, len = 0.7, freq = 2350): Layer => ({
  at,
  len,
  gain,
  freq,
  attack: 0.001,
  parts: [
    [1, 1, 1],
    [1.007, 0.8, 0.9],
    [2.32, 0.6, 0.6],
    [3.87, 0.35, 0.35],
  ],
});
/** Ghungroo: a handful of ankle bells, never quite together. */
const ghungroo = (at: number, gain: number, count: number): Layer[] =>
  Array.from({ length: count }, (_, i) => ({
    at: at + i * 0.021 + ((i * 7) % 5) * 0.004,
    len: 0.09,
    gain: gain * (0.6 + ((i * 3) % 4) * 0.13),
    freq: 4300 + ((i * 11) % 7) * 330,
    attack: 0.001,
    parts: [
      [1, 1, 1],
      [1.47, 0.5, 0.6],
    ],
  }));
/** Sitar: a bright pluck that closes down, pulled from one note to another. */
const sitar = (from: number, to: number, len = 0.5, gain = 0.16): Layer[] => [
  { len, gain, freq: from, to, wave: "sawtooth", attack: 0.002, filter: ["lowpass", 4200, 3, 600] },
  { len: len * 0.8, gain: gain * 0.35, freq: from * 1.5, attack: 0.02 },
];
const bansuri = (from: number, to: number, at = 0, len = 0.16, gain = 0.13): Layer[] => [
  {
    at,
    len,
    gain,
    freq: from,
    to,
    attack: 0.025,
    wobble: [6, 9],
    parts: [
      [1, 1, 1],
      [2, 0.18, 0.8],
    ],
  },
  { at, len: len * 0.7, gain: gain * 0.35, attack: 0.02, filter: ["bandpass", to * 1.5, 2] },
];
const shehnai = (freq: number, at: number, len: number): Layer => ({
  at,
  len,
  gain: 0.1,
  freq: freq * 0.97,
  to: freq,
  wave: "sawtooth",
  attack: 0.02,
  wobble: [6.5, 10],
  filter: ["bandpass", 1700, 0.9],
});
/** Auto-rickshaw horn: two reeds and a tinny trumpet. */
const horn = (freq: number, at: number, len: number): Layer[] =>
  [1, 1.26].map((n) => ({
    at,
    len,
    gain: 0.12,
    freq: freq * n,
    wave: "square",
    attack: 0.008,
    filter: ["bandpass", 1250, 1.1],
  }));
/** Bicycle bell: a striker running round the dome. */
const cycleBell = (at: number): Layer[] =>
  Array.from({ length: 5 }, (_, i) => ({
    at: at + i * 0.034,
    len: i === 4 ? 0.42 : 0.12,
    gain: 0.07,
    freq: 2650,
    attack: 0.001,
    parts: [
      [1, 1, 1],
      [1.52, 0.7, 0.7],
      [2.6, 0.35, 0.4],
    ],
  }));
/** Khartal: wooden clappers. */
const khartal = (at: number, freq = 1500, gain = 0.3): Layer[] => [
  click(at, gain, freq, 0.03),
  { at, len: 0.03, gain: gain * 0.4, freq, attack: 0.001 },
];

const desi: Record<keyof typeof original, Cue> = {
  tap: () => tabla(440, 0, 0.17, 0.12),
  select: (step) => [bowl(climb(raga, step, SA))],
  destructive: () => dhol(),
  toggleOn: () => [...tabla(330, 0, 0.16, 0.1), ...tabla(495, 0.08, 0.19)],
  toggleOff: () => [...tabla(495, 0, 0.16, 0.1), ...baya(150, 95, 0.08, 0.32, 0.22)],
  open: () => sitar(SA / 2, (SA / 2) * 1.5),
  close: () => sitar((SA / 2) * 1.5, SA / 2, 0.36, 0.14),
  swoosh: () => ghungroo(0, 0.06, 13),
  tick: () => khartal(0, 1900, 0.12),
  sliderTick: (step) => [{ len: 0.03, gain: 0.03, freq: 3600 + 60 * clamp(step, 0, 20), attack: 0.001 }],
  key: (step) => [santoor(climb(raga, step, SA), 0, 0.12, 0.4)],
  success: () => [
    santoor(SA, 0),
    santoor(SA * 1.26, 0.08),
    santoor(SA * 1.5, 0.16),
    santoor(SA * 2, 0.24, 0.13, 0.7),
    manjira(0.24, 0.05),
  ],
  error: () => [...horn(415, 0, 0.13), ...horn(330, 0.18, 0.24)],
  warning: () => [...cycleBell(0), ...cycleBell(0.3)],
  copy: () => [...khartal(0, 1700), ...khartal(0.075, 1250)],
  notification: () => [shehnai(SA * 1.12, 0, 0.12), shehnai(SA * 1.26, 0.11, 0.12), shehnai(SA * 1.5, 0.22, 0.42)],
  chirp: () => bansuri(SA * 1.5, SA * 2),
  command: () => [
    ...tabla(440, 0, 0.14, 0.08),
    ...tabla(440, 0.07, 0.14, 0.08),
    ...baya(95, 140, 0.14, 0.34),
    ...tabla(440, 0.14, 0.18),
  ],
  blocked: () => [
    {
      len: 0.08,
      gain: 0.3,
      freq: 165,
      to: 140,
      attack: 0.001,
      parts: [
        [1, 1, 1],
        [2.4, 0.3, 0.4],
      ],
    },
    click(0, 0.12, 700, 0.03),
  ],
  message: () => [manjira(0, 0.07, 0.35), manjira(0.13, 0.08, 0.7, 2800)],
  remove: () => baya(170, 75, 0, 0.36, 0.34),
};

/** Evens out the desi set against the original, so changing sets does not change the volume. */
const trim: Partial<Record<keyof typeof original, number>> = {
  tap: 0.6,
  select: 0.5,
  toggleOn: 0.5,
  toggleOff: 0.35,
  key: 0.3,
  success: 0.55,
  error: 1.4,
  copy: 0.7,
  notification: 2.2,
  chirp: 0.65,
  command: 0.28,
  message: 0.75,
  remove: 0.3,
};

const packs = { original, desi };
export type SoundName = keyof typeof original;
export type SoundPack = keyof typeof packs;
export const SOUND_NAMES = Object.keys(original) as SoundName[];

/* ---- Playing ---- */

let noise: AudioBuffer | null = null;
function hiss(ctx: BaseAudioContext) {
  if (noise?.sampleRate !== ctx.sampleRate) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noise;
}

/** Writes a sound into any audio context. `playSound` uses it live, and it also works offline to save a file. */
export function scheduleSound(
  ctx: BaseAudioContext,
  out: AudioNode,
  name: SoundName,
  { pack = "original", step = 0, volume = 1 }: { pack?: SoundPack; step?: number; volume?: number } = {},
) {
  const level = volume * (pack === "desi" ? (trim[name] ?? 1) : 1);
  for (const layer of packs[pack][name](step) as Layer[]) {
    const t = ctx.currentTime + (layer.at ?? 0),
      attack = layer.attack ?? 0.006;
    let bus = out;
    if (layer.filter) {
      const [type, freq, q, to] = layer.filter,
        filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(freq, t);
      if (to) filter.frequency.exponentialRampToValueAtTime(to, t + layer.len);
      filter.connect(out);
      bus = filter;
    }
    for (const [ratio, loud, share] of layer.parts ?? [[1, 1, 1]]) {
      const end = t + Math.max(attack + 0.005, layer.len * share),
        g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, layer.gain * loud * level), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      g.connect(bus);
      let source: AudioScheduledSourceNode;
      if (layer.freq) {
        const o = ctx.createOscillator();
        o.type = layer.wave ?? "sine";
        o.frequency.setValueAtTime(layer.freq * ratio, t);
        if (layer.to) o.frequency.exponentialRampToValueAtTime(layer.to * ratio, t + layer.len * 0.7);
        if (layer.wobble) {
          const lfo = ctx.createOscillator(),
            depth = ctx.createGain();
          lfo.frequency.value = layer.wobble[0];
          depth.gain.value = layer.wobble[1];
          lfo.connect(depth).connect(o.frequency);
          lfo.start(t);
          lfo.stop(end);
        }
        source = o;
      } else {
        const b = ctx.createBufferSource();
        b.buffer = hiss(ctx);
        source = b;
      }
      source.connect(g);
      source.start(t);
      source.stop(end + 0.01);
    }
  }
}

let audio: AudioContext | null = null;
let master: AudioNode | null = null;
let soundOn = true;
let currentPack: SoundPack = "original";
let lastPlayed = 0;
const soundListeners = new Set<(name: SoundName, step: number) => void>();
const packListeners = new Set<() => void>();

export const setSoundEnabled = (on: boolean) => {
  soundOn = on;
};
export const setSoundPack = (pack: SoundPack) => {
  currentPack = pack;
  packListeners.forEach((l) => l());
};
const watchPack = (listener: () => void) => {
  packListeners.add(listener);
  return () => void packListeners.delete(listener);
};
export const useSoundPack = () =>
  useSyncExternalStore(
    watchPack,
    () => currentPack,
    () => currentPack,
  );

/** Browsers allow this only after the person has clicked or pressed a key. */
export function playSound(
  name: SoundName,
  options: number | { volume?: number; step?: number; pack?: SoundPack } = {},
) {
  const { volume = 1, step = 0, pack = currentPack } = typeof options === "number" ? { volume: options } : options;
  lastPlayed = performance.now();
  soundListeners.forEach((l) => l(name, step));
  if (!soundOn || typeof AudioContext === "undefined") return;
  if (!audio) {
    audio = new AudioContext();
    // Keeps several sounds at once from distorting.
    const limit = audio.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.connect(audio.destination);
    master = limit;
  }
  void audio.resume();
  scheduleSound(audio, master!, name, { pack, step, volume });
}

/* ---- Sounds for a whole page ---- */

const controls =
  "[data-sound], button, a[href], summary, input, [role=button], [role=option], [role^=menuitem], [role=tab], [role=radio], [role=switch], [role=checkbox]";
const isOn = (el: Element) =>
  el instanceof HTMLInputElement
    ? el.checked
    : (el.getAttribute("aria-checked") ?? el.getAttribute("aria-pressed")) === "true";

/**
 * Gives every control on the page a sound, worked out from its role and state.
 * Set `data-sound="copy"` on a control to choose one, or `data-sound="none"` to keep it quiet.
 */
export function InterfaceSounds({ on = true, volume = 0.7 }: { on?: boolean; volume?: number }) {
  useEffect(() => {
    if (!on) return;
    let held = false,
      lastKey = 0,
      lastTick = 0;
    // Waits for the click to take effect, and stays out of the way if the click played its own sound.
    const later = (choose: () => [SoundName, number?] | null) => {
      const from = performance.now();
      window.setTimeout(() => {
        if (lastPlayed >= from) return;
        const cue = choose();
        if (cue) playSound(cue[0], { volume, step: cue[1] });
      });
    };
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.(controls);
      if (!el) return;
      const named = el.getAttribute("data-sound"),
        role = el.getAttribute("role") ?? "",
        type = el instanceof HTMLInputElement ? el.type : "";
      if (named) return named === "none" ? undefined : later(() => (named in original ? [named as SoundName] : null));
      if (type === "checkbox" || /^(switch|checkbox|menuitemcheckbox)$/.test(role) || el.hasAttribute("aria-pressed"))
        return later(() => [isOn(el) ? "toggleOn" : "toggleOff"]);
      if (el.hasAttribute("aria-expanded") || el.tagName === "SUMMARY")
        return later(() => [
          el.getAttribute("aria-expanded") === "true" || (el.parentElement as HTMLDetailsElement)?.open
            ? "open"
            : "close",
        ]);
      if (type === "radio" || /^(option|tab|radio|menuitem|menuitemradio)$/.test(role)) {
        const group =
          el.closest("[role=listbox], [role=menu], [role=menubar], [role=tablist], [role=radiogroup], fieldset") ??
          el.parentElement!;
        const place = [...group.querySelectorAll(role ? `[role=${role}]` : "input[type=radio]")].indexOf(el);
        return later(() => ["select", place]);
      }
      if (type && !/^(button|submit|reset)$/.test(type)) return;
      const says = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim();
      if (/^clear/i.test(says)) return later(() => ["chirp"]);
      if (/^(remove|delete)/i.test(says)) return later(() => ["remove"]);
      const dialog = el.closest("[role=dialog], dialog");
      const dialogs = () => document.querySelectorAll("[role=dialog], [role=alertdialog], dialog[open]").length,
        before = dialogs();
      later(() => {
        if (/^(close|cancel|dismiss|hide)/i.test(says)) return ["close"];
        if (dialogs() > before) return ["open"];
        return [dialog && (!dialog.isConnected || dialog.matches("[data-status=close]")) ? "swoosh" : "tap"];
      });
    };
    const onDown = (e: PointerEvent) => {
      held = true;
      const target = e.target as Element;
      if (target.closest(controls)?.matches(":not(:disabled)")) return;
      const inside = (el: Element) => {
        const r = el.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      };
      if (
        [target, ...target.querySelectorAll(":disabled, [aria-disabled=true]")].some(
          (el) => el.matches(":disabled, [aria-disabled=true]") && inside(el),
        )
      )
        playSound("blocked", volume);
    };
    const onUp = () => {
      held = false;
    };
    const onKey = (e: KeyboardEvent) => {
      lastKey = performance.now();
      if (e.key === "Escape" && document.querySelector("[role=dialog], [role=menu], [role=listbox], dialog[open]"))
        playSound("close", volume);
    };
    const onInput = (e: Event) => {
      const el = e.target as HTMLInputElement;
      if (el.autocomplete === "one-time-code")
        playSound(el.value ? "key" : "tick", { volume, step: el.value.length - 1 });
    };
    // Sliders report each value they pass through, however they are moved.
    const sliders = new MutationObserver((changes) => {
      const el = changes[changes.length - 1].target as Element,
        now = performance.now();
      if (el.getAttribute("role") !== "slider" || now - lastTick < 32) return;
      const [min, max, value] = ["min", "max", "now"].map((k) => Number(el.getAttribute(`aria-value${k}`)));
      const step = Math.round(((value - min) / (max - min || 1)) * 20);
      if (held) playSound("sliderTick", { volume, step });
      else if (now - lastKey < 60) playSound("tick", volume);
      else return;
      lastTick = now;
    });
    sliders.observe(document.body, { subtree: true, attributeFilter: ["aria-valuenow"] });
    const onNamed = (e: Event) => {
      const name = (e as CustomEvent<string>).detail;
      if (name in original) playSound(name as SoundName, volume);
    };
    window.addEventListener("click", onClick, true);
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("input", onInput, true);
    window.addEventListener("interface-sound", onNamed);
    return () => {
      sliders.disconnect();
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("input", onInput, true);
      window.removeEventListener("interface-sound", onNamed);
    };
  }, [on, volume]);
  return null;
}

/** Bars that jump with each sound: taller for louder, further right for higher. */
export function SoundMeter({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const hit = (name: SoundName, step: number) => {
      const bars = [...ref.current!.children],
        jumps = new Map<number, { delay: number; height: number; len: number }>();
      for (const layer of packs[currentPack][name](step) as Layer[]) {
        const freq = layer.to ?? layer.freq ?? layer.filter?.[1] ?? 1000;
        const mid = clamp((Math.log2(freq) - 6) / 6.2, 0, 1) * (bars.length - 1);
        bars.forEach((_, i) => {
          const height = Math.exp(-((i - mid) ** 2) / 18) * Math.min(1, layer.gain * 6.5);
          if (height > (jumps.get(i)?.height ?? 0.04))
            jumps.set(i, { height, len: layer.len, delay: (layer.at ?? 0) * 1000 + Math.abs(i - mid) * 9 });
        });
      }
      for (const [i, { delay, height, len }] of jumps)
        play(bars[i], [{ scale: "1 .08" }, { scale: `1 ${0.08 + height * 0.92}` }, { scale: "1 .08" }], {
          delay,
          duration: 220 + len * 900,
          easing: "ease-out",
        });
    };
    soundListeners.add(hit);
    return () => {
      soundListeners.delete(hit);
    };
  }, []);
  return (
    <div ref={ref} aria-hidden className={cn("flex h-24 w-full items-center gap-1", className)}>
      {Array.from({ length: 36 }, (_, i) => (
        <span key={i} className="h-full flex-1 scale-y-[.08] rounded-full bg-primary" />
      ))}
    </div>
  );
}

export function SoundToggle({ defaultOn = true, className }: { defaultOn?: boolean; className?: string }) {
  const [on, set] = useState(defaultOn);
  return (
    <Switch
      label="Interface sounds"
      checked={on}
      className={className}
      onCheckedChange={(v) => {
        setSoundEnabled(v);
        set(v);
        if (v) playSound("toggleOn");
      }}
    />
  );
}
