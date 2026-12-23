import { type ReactNode, useState } from "react";
import { kolamImage } from "@/components/kolam";
import { cn } from "@/lib/utils";

/* Sample content and small helpers used by more than one demo file. */

export const art = [
  [3, "#ffffff", "#0b5d66"],
  [5, "#13383f", "#f4bd3a"],
  [8, "#f4bd3a", "#13252c"],
  [11, "#ffffff", "#bd2f2a"],
  [14, "#0b5d66", "#dcebeb"],
  [21, "#ffffff", "#4b3b7a"],
].map(([s, a, b], i) => kolamImage(s as number, a as string, b as string, 4 + (i % 3)));

export const Fill = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("grid h-full place-items-center rounded-lg bg-muted p-6 text-sm", className)}>{children}</div>
);

export const Row = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("flex flex-wrap items-center gap-3", className)}>{children}</div>
);

export const Glyph = ({ k }: { k: number }) => (
  <svg viewBox="0 0 24 24" className="size-[1em]" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
    {
      [
        <>
          <circle cx="9" cy="12" r="6" />
          <circle cx="15" cy="12" r="6" />
        </>,
        <path d="M12 3 21 12 12 21 3 12Z M12 8v8M8 12h8" />,
        <path d="M4 18V6l8 8 8-8v12" />,
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18" />
        </>,
        <path d="M5 5h14v14H5zM5 12h14" />,
        <path d="M12 3c6 5 6 13 0 18-6-5-6-13 0-18Z" />,
      ][k]
    }
  </svg>
);

export const LOGOS = ["Marina Freight", "Neem Labs", "Tidal", "Halfmoon", "Gridwork", "Leaf & Co"].map((name, k) => ({
  id: name,
  name,
  logo: <Glyph k={k} />,
}));

export const cities = [
  { value: "chennai", label: "Chennai", hint: "Tamil Nadu" },
  { value: "bengaluru", label: "Bengaluru", hint: "Karnataka" },
  { value: "hyderabad", label: "Hyderabad", hint: "Telangana" },
  { value: "kochi", label: "Kochi", hint: "Kerala" },
  { value: "pune", label: "Pune", hint: "Maharashtra" },
  { value: "jaipur", label: "Jaipur", hint: "Rajasthan" },
];

export function SelectState<T>({ init, children }: { init: T; children: (v: T, set: (v: T) => void) => ReactNode }) {
  const [v, set] = useState(init);
  return <>{children(v, set)}</>;
}

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

export const lorem =
  "Rice flour is let fall in a thin line between thumb and finger. The hand moves quickly, because a slow line breaks.";

/** Three colors to try on components that take a `color`. */
export const ColorDots = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <div role="radiogroup" aria-label="Color" className="flex gap-1">
    {[
      ["#ff5e1f", "Orange"],
      ["#257de0", "Blue"],
      ["#6a4ce2", "Violet"],
    ].map(([c, name]) => (
      <label key={c} title={name} className="relative grid size-8 cursor-pointer place-items-center">
        <input
          type="radio"
          name="demo-color"
          aria-label={name}
          checked={value === c}
          onChange={() => onChange(c)}
          className="peer absolute inset-0 cursor-pointer opacity-0"
        />
        <span
          style={{ backgroundColor: c }}
          className="size-4.5 rounded-full ring-offset-3 ring-offset-background transition-shadow duration-150 peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-6 peer-focus-visible:outline-ring"
        />
      </label>
    ))}
  </div>
);
