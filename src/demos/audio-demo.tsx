import { useEffect, useState } from "react";
import { TbUpload } from "react-icons/tb";
import { AudioStream } from "@/components/ui/kolam/audio-stream";
import { Button } from "@/components/ui/kolam/button";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { ColorDots } from "./shared";

/** Twelve seconds of plucked notes, worked out here so the project needs no audio file. */
function makeTune() {
  const rate = 22050,
    length = rate * 12,
    mix = new Float32Array(length);
  const scale = [261.63, 293.66, 329.63, 392, 493.88, 523.25, 587.33, 659.25];
  const tune = [0, 2, 3, 4, 5, 4, 3, 5, 6, 7, 6, 5, 4, 3, 2, 3, 4, 5, 7, 6, 5, 3, 4, 2, 3, 1, 0, 2, 0];
  let at = 0;
  tune.forEach((n, i) => {
    const f = scale[n],
      loud = i % 7 === 0 ? 0.5 : i % 3 === 0 ? 0.32 : 0.2;
    for (let t = 0; t < rate * 1.1 && at + t < length; t++) {
      const s = t / rate,
        ring = Math.exp(-s * 5) * Math.min(1, t / 60);
      mix[at + t] +=
        loud *
        ring *
        (Math.sin(6.2832 * f * s) + 0.45 * Math.sin(12.566 * f * s) + 0.2 * Math.sin(18.85 * f * s) * Math.exp(-s * 8));
    }
    at += Math.round(rate * (i % 7 === 6 ? 0.8 : i % 2 ? 0.28 : 0.42));
  });
  const file = new DataView(new ArrayBuffer(44 + length * 2));
  const text = (o: number, s: string) => [...s].forEach((c, i) => file.setUint8(o + i, c.charCodeAt(0)));
  text(0, "RIFF");
  file.setUint32(4, 36 + length * 2, true);
  text(8, "WAVEfmt ");
  file.setUint32(16, 16, true);
  file.setUint16(20, 1, true);
  file.setUint16(22, 1, true);
  file.setUint32(24, rate, true);
  file.setUint32(28, rate * 2, true);
  file.setUint16(32, 2, true);
  file.setUint16(34, 16, true);
  text(36, "data");
  file.setUint32(40, length * 2, true);
  mix.forEach((v, i) => file.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32000, true));
  return URL.createObjectURL(new Blob([file.buffer], { type: "audio/wav" }));
}

export default function AudioDemo() {
  const [source, setSource] = useState<"animation" | "microphone" | "file">("animation");
  const [color, setColor] = useState("#ff5e1f");
  const [file, setFile] = useState<{ name: string; url: string }>();
  useEffect(() => {
    if (source === "file" && !file) setFile({ name: "Sample tune", url: makeTune() });
  }, [source, file]);
  useEffect(() => () => void (file && URL.revokeObjectURL(file.url)), [file]);
  return (
    <div className="grid w-full max-w-3xl gap-6">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <ToggleGroup
          label="Where the sound comes from"
          value={[source]}
          onValueChange={([v]) => setSource(v as typeof source)}
          options={[
            { value: "animation", label: "Animation" },
            { value: "microphone", label: "Microphone" },
            { value: "file", label: "Audio file" },
          ]}
        />
        <ColorDots value={color} onChange={setColor} />
      </div>
      <AudioStream key={source} source={source} src={file?.url} color={color} />
      {source === "file" && (
        <div className="flex flex-wrap items-center justify-center gap-3 text-[13px] text-muted-foreground">
          <span className="max-w-60 truncate">{file?.name}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => (e.currentTarget.nextElementSibling as HTMLElement).click()}
          >
            <TbUpload />
            Choose a file
          </Button>
          <input
            type="file"
            accept="audio/*"
            aria-label="Audio file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setFile({ name: f.name, url: URL.createObjectURL(f) });
            }}
          />
        </div>
      )}
    </div>
  );
}
