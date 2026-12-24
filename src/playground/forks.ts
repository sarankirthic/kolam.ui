import { DEMO, demoOf, type Files, sources } from "./sources";

/* A fork is only the files someone changed. The originals are never written to. */

const MAX_BYTES = 2_000_000;
const keyOf = (id: string) => `playground:${id}`;

export const originalOf = (id: string, path: string) => (path === DEMO ? demoOf(id) : (sources[path] ?? ""));

/** Keeps the files that exist here and really differ. Links and storage can hold anything. */
function clean(id: string, value: unknown): Files {
  if (typeof value !== "object" || value === null) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      ([path, code]) =>
        typeof code === "string" &&
        (path === DEMO || Object.hasOwn(sources, path)) &&
        code !== originalOf(id, path),
    ),
  );
}

export function readFork(id: string): Files {
  try {
    return clean(id, JSON.parse(localStorage.getItem(keyOf(id)) ?? "{}"));
  } catch {
    return {};
  }
}

/** Returns false if the browser refused to store it. */
export function saveFork(id: string, edits: Files) {
  try {
    if (Object.keys(edits).length) localStorage.setItem(keyOf(id), JSON.stringify(edits));
    else localStorage.removeItem(keyOf(id));
    return true;
  } catch {
    return false;
  }
}

/** Packs a fork into text for a link. The part after # never reaches a server. */
export async function pack(edits: Files) {
  const stream = new Blob([JSON.stringify(edits)]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/** Throws if the link is damaged, or unpacks to something far too large. */
export async function unpack(id: string, text: string): Promise<Files> {
  const bytes = Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  const decoder = new TextDecoder();
  let json = "";
  let size = 0;
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.length;
    if (size > MAX_BYTES) {
      void reader.cancel();
      throw new Error("The shared code is too large");
    }
    json += decoder.decode(part.value, { stream: true });
  }
  return clean(id, JSON.parse(json));
}
