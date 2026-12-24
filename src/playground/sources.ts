import demos from "virtual:playground-demos";

/* The extra "bundle" keeps these apart from the one-by-one source files the component pages load. */
const text = import.meta.glob<string>(
  [
    "/src/components/**/*.{ts,tsx,css}",
    "/src/lib/**/*.{ts,tsx,css}",
    "/src/layout/{theme,sidebar,sound-setting}.tsx",
    "/src/demos/{shared,scenes,products,globe-data}.{ts,tsx}",
  ],
  { query: "?raw&bundle", import: "default", eager: true },
);

export type Files = Record<string, string>;

/** Every file a preview can import, by its path from the project root. */
export const sources: Files = Object.fromEntries(Object.entries(text).map(([path, code]) => [path.slice(1), code]));

export const DEMO = "demo.tsx";
export const demoOf = (id: string) => demos[id] ?? "";
