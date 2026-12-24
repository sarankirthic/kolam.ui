import { transform } from "sucrase";
import type { Files } from "./sources";

type Module = Record<string, unknown>;

/* Packages a preview may import. Each one loads the first time some code asks for it. */
const packages: Record<string, () => Promise<Module>> = {
  react: () => import("react"),
  "react/jsx-runtime": () => import("react/jsx-runtime"),
  "react-dom": () => import("react-dom"),
  "react-icons": () => import("react-icons"),
  "react-icons/tb": () => import("virtual:site-icons"),
  "react-icons/tb?all": () => import("virtual:all-icons"),
  "@floating-ui/react": () => import("@floating-ui/react"),
  "@react-three/fiber": () => import("@react-three/fiber"),
  three: () => import("three"),
  clsx: () => import("clsx"),
  "tailwind-merge": () => import("tailwind-merge"),
  "src/demos/demo.webm": () => import("@/demos/demo.webm"),
};
const ready = new Map<string, Module>();
async function loadPackage(name: string) {
  // The compiler looks for __esModule to tell a default export from a whole package.
  if (!ready.has(name)) ready.set(name, { ...(await packages[name]()), __esModule: true });
}

/** Turns "@/lib/utils" or "./types" into the path of a file, or returns a package name as it is. */
function locate(name: string, from: string, files: Files) {
  let path = name;
  if (name.startsWith("@/")) path = `src/${name.slice(2)}`;
  else if (name.startsWith(".")) {
    const parts = from.split("/").slice(0, -1);
    for (const part of name.split("/")) {
      if (part === "..") parts.pop();
      else if (part !== ".") parts.push(part);
    }
    path = parts.join("/");
  }
  const found = ["", ".tsx", ".ts", "/index.ts", "/index.tsx"].find((end) => Object.hasOwn(files, path + end));
  if (found !== undefined) return path + found;
  if (Object.hasOwn(packages, path)) return path;
  throw new Error(`${from}: cannot find "${name}". The playground has Kolam's own files and packages only.`);
}

type Compiled = { source: string; code: string; needs: string[]; icons: string[] };
const cache = new Map<string, Compiled>();
function compile(path: string, source: string): Compiled {
  const old = cache.get(path);
  if (old?.source === source) return old;
  const { code } = transform(source, {
    transforms: ["typescript", "jsx", "imports"],
    jsxRuntime: "automatic",
    production: true,
    filePath: path,
  });
  const next = {
    source,
    code,
    needs: [...new Set([...code.matchAll(/\brequire\((['"])(.+?)\1\)/g)].map((m) => m[2]))],
    icons: code.match(/\bTb[A-Z]\w*/g) ?? [],
  };
  cache.set(path, next);
  return next;
}

/** Compiles the entry files and everything they import, then runs them. Nothing is shared between two runs. */
export async function run(entries: string[], files: Files) {
  const compiled = new Map<string, Compiled>();
  const wanted = new Set(["react/jsx-runtime"]);
  const icons = new Set<string>();
  const css = new Set<string>();
  const visit = (path: string) => {
    if (compiled.has(path)) return;
    const file = compile(path, files[path]);
    compiled.set(path, file);
    file.icons.forEach((icon) => icons.add(icon));
    for (const name of file.needs) {
      const target = locate(name, path, files);
      if (target.endsWith(".css")) css.add(target);
      else if (Object.hasOwn(files, target)) visit(target);
      else wanted.add(target);
    }
  };
  entries.forEach(visit);
  await Promise.all([...wanted].map(loadPackage));

  let iconSet = "react-icons/tb";
  if (wanted.has(iconSet) && [...icons].some((icon) => !(icon in ready.get("react-icons/tb")!))) {
    iconSet = "react-icons/tb?all";
    await loadPackage(iconSet);
  }

  const modules = new Map<string, { exports: Module }>();
  const load = (path: string): Module => {
    const known = modules.get(path);
    if (known) return known.exports;
    if (path.endsWith(".css")) return {};
    const file = compiled.get(path);
    if (!file) return ready.get(path === "react-icons/tb" ? iconSet : path)!;
    const module = { exports: {} as Module };
    // Kept before it runs, so files that import each other work.
    modules.set(path, module);
    new Function("require", "exports", "module", `${file.code}\n//# sourceURL=${path}`)(
      (name: string) => load(locate(name, path, files)),
      module.exports,
      module,
    );
    return module.exports;
  };
  return { modules: entries.map(load), css: [...css].map((path) => files[path]).join("\n") };
}
