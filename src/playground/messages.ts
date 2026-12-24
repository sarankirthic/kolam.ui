import type { Files } from "./sources";

/** Sent to the preview frame. */
export type ToFrame =
  | { type: "run"; id: number; demo: string; edits: Files; dark: boolean; sound: string }
  | { type: "theme"; dark: boolean };

/** Sent back by it. */
export type FromFrame = { type: "ready" } | { type: "ok"; id: number } | { type: "error"; id: number; message: string };
