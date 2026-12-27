import { useEffect, useState } from "react";
import { AudioPlayer } from "@/components/ui/kolam/audio-player";

const RATE = 11025;
const SECONDS = 12;

/** Makes a few soft bell notes at random, so the demo needs no sound file. */
function makeSound() {
  const samples = new Float32Array(RATE * SECONDS);
  const scale = [262, 294, 330, 392, 440, 523];
  for (let t = 0; t < SECONDS - 1.5; t += 0.3 + Math.random() * 0.5) {
    const pitch = scale[Math.floor(Math.random() * scale.length)],
      loud = 0.12 + Math.random() * 0.3,
      from = Math.floor(t * RATE);
    for (let i = 0; i < RATE * 1.4 && from + i < samples.length; i++) {
      const s = i / RATE;
      samples[from + i] += loud * Math.exp(-s * 4) * Math.min(1, s * 200) * (Math.sin(6.2832 * pitch * s) + 0.3 * Math.sin(6.2832 * pitch * 2.01 * s));
    }
  }
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const word = (at: number, text: string) => [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  word(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  word(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  word(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((v, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  const bars = 56,
    each = Math.floor(samples.length / bars);
  const peaks = Array.from({ length: bars }, (_, b) => samples.subarray(b * each, (b + 1) * each).reduce((m, v) => Math.max(m, Math.abs(v)), 0));
  const top = Math.max(...peaks);
  return { file: new Blob([view], { type: "audio/wav" }), peaks: peaks.map((p) => p / top) };
}

export default function AudioPlayerDemo() {
  const [sound, setSound] = useState<{ src: string; peaks: number[] } | null>(null);
  useEffect(() => {
    const { file, peaks } = makeSound();
    const src = URL.createObjectURL(file);
    setSound({ src, peaks });
    return () => URL.revokeObjectURL(src);
  }, []);
  return <div className="min-h-28 w-full max-w-md">{sound && <AudioPlayer title="Wind chimes" note="Made by the page" src={sound.src} peaks={sound.peaks} />}</div>;
}
