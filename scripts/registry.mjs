// Generates registry.json from src/demos/catalog.ts and each component's own, direct imports.
// Run: npm run registry  (set REGISTRY_REF=branch-name to address this repo's own items at a ref)
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const OWNER_REPO = "sarankirthic/kolam.ui"; // keep in sync with src/registryConfig.ts
const ref = process.env.REGISTRY_REF;
const addr = (item) => `${OWNER_REPO}/${item}${ref ? `#${ref}` : ""}`;

const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
function versioned(name) {
  const range = allDeps[name];
  if (!range) throw new Error(`registry.mjs: no version for package "${name}" in package.json`);
  return `${name}@${range}`;
}

// --- catalog.ts: id, name, note, group id for every component, parsed as text so this stays a plain Node script. ---
const catalogSrc = ts.createSourceFile(
  "catalog.ts",
  fs.readFileSync(path.join(root, "src/demos/catalog.ts"), "utf8"),
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TS,
);
const str = (node) => (node && ts.isStringLiteralLike(node) ? node.text : undefined);
const prop = (obj, name) => obj.properties.find((p) => p.name?.getText() === name)?.initializer;

let groupsNode;
ts.forEachChild(catalogSrc, (node) => {
  if (ts.isVariableStatement(node))
    for (const d of node.declarationList.declarations) if (d.name.getText() === "groups") groupsNode = d.initializer;
});
if (!groupsNode || !ts.isArrayLiteralExpression(groupsNode)) throw new Error("registry.mjs: couldn't find `groups` in catalog.ts");

const catalog = new Map(); // id -> { name, note, groupId }
for (const group of groupsNode.elements) {
  const groupId = str(prop(group, "id"));
  const entries = prop(group, "entries");
  for (const entry of entries.elements) {
    const id = str(prop(entry, "id"));
    catalog.set(id, { name: str(prop(entry, "name")), note: str(prop(entry, "note")), groupId });
  }
}

// --- each component's own files ---
const uiDir = path.join(root, "src/components/ui/kolam");
function listFolder(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) out.push(...listFolder(path.join(dir, entry.name), base));
    else if (/\.(tsx?|css)$/.test(entry.name)) out.push(path.relative(base, path.join(dir, entry.name)));
  }
  return out.sort();
}

const ownFiles = new Map(); // id -> [{ repoPath, target }]
for (const id of catalog.keys()) {
  const folder = path.join(uiDir, id);
  if (fs.existsSync(folder) && fs.statSync(folder).isDirectory()) {
    ownFiles.set(
      id,
      listFolder(folder).map((rel) => ({
        repoPath: `src/components/ui/kolam/${id}/${rel}`,
        target: `@ui/kolam/${id}/${rel}`,
      })),
    );
  } else {
    const tsxPath = path.join(uiDir, `${id}.tsx`);
    if (!fs.existsSync(tsxPath)) throw new Error(`registry.mjs: no source file for component "${id}" (${tsxPath})`);
    const files = [{ repoPath: `src/components/ui/kolam/${id}.tsx`, target: `@ui/kolam/${id}.tsx` }];
    const cssPath = path.join(uiDir, `${id}.css`);
    if (fs.existsSync(cssPath)) files.push({ repoPath: `src/components/ui/kolam/${id}.css`, target: `@ui/kolam/${id}.css` });
    ownFiles.set(id, files);
  }
}

// --- direct imports of a component's own files (no transitive closure) ---
function parse(file) {
  return ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}
function directImports(id) {
  const packages = new Set();
  const registryDeps = new Set();
  const extraFiles = []; // sibling files pulled in by a local import that isn't a catalog component (e.g. india-map.ts)
  for (const { repoPath } of ownFiles.get(id)) {
    const file = parse(path.join(root, repoPath));
    for (const node of file.statements) {
      if (!ts.isImportDeclaration(node)) continue;
      const from = node.moduleSpecifier.text;
      if (from === "react" || from === "react-dom" || from.startsWith("./") || from.startsWith("../")) continue;
      if (from.startsWith("@/components/ui/kolam/")) {
        const name = from.split("/").pop();
        if (catalog.has(name)) registryDeps.add(addr(name));
        else {
          const siblingPath = `src/components/ui/kolam/${name}.ts`;
          if (!fs.existsSync(path.join(root, siblingPath)))
            throw new Error(`registry.mjs: "${id}" imports unresolved local "${from}" (${repoPath})`);
          extraFiles.push({ repoPath: siblingPath, target: `@ui/kolam/${name}.ts` });
        }
      } else if (from === "@/lib/utils") registryDeps.add("utils");
      else if (from === "@/lib/kolam/utils" || from === "@/lib/kolam/motion") registryDeps.add(addr("kolam-base"));
      else if (from === "@/lib/kolam/floating") registryDeps.add(addr("kolam-floating"));
      else if (from.startsWith("@/")) throw new Error(`registry.mjs: "${id}" imports unresolved local "${from}" (${repoPath})`);
      else packages.add(from.startsWith("@") ? from.split("/").slice(0, 2).join("/") : from.split("/")[0]);
    }
  }
  return { packages, registryDeps, extraFiles };
}

// --- base/theme CSS payloads (filled in by scripts/registry-css.mjs once it exists) ---
let baseCss = { cssVars: {}, css: {}, files: [] };
let themeCss = { cssVars: {} };
const cssModulePath = path.join(root, "scripts/registry-css.mjs");
if (fs.existsSync(cssModulePath)) {
  const mod = await import(cssModulePath);
  ({ baseCss, themeCss } = mod.buildRegistryCss());
}

const items = [];

for (const [id, info] of catalog) {
  const { packages, registryDeps, extraFiles } = directImports(id);
  const files = [...ownFiles.get(id), ...extraFiles].map((f) => ({
    path: f.repoPath,
    type: "registry:ui",
    target: f.target,
  }));
  const registryDependencies = ["utils", addr("kolam-base"), ...[...registryDeps].filter((d) => d !== "utils" && d !== addr("kolam-base"))];
  const seen = new Set();
  const dedupedDeps = registryDependencies.filter((d) => (seen.has(d) ? false : seen.add(d)));
  const item = {
    name: id,
    type: "registry:ui",
    title: info.name,
    description: info.note,
    categories: [info.groupId],
    registryDependencies: dedupedDeps,
    files,
  };
  if (packages.size) item.dependencies = [...packages].sort().map(versioned);
  if (id === "globe") item.devDependencies = [versioned("@types/three")];
  const docs = {
    "region-map": "The map is from DataMeet, CC BY 4.0, and the credit must stay.",
    "payment-card": "For show only. Never pass a real full card number or security code.",
    "audio-stream": "The microphone needs HTTPS or localhost.",
    sound: "Mount <InterfaceSounds /> once, near the root.",
    toast: "Put <Toaster /> on the page once.",
  }[id];
  if (docs) item.docs = docs;
  items.push(item);
}

items.push({
  name: "kolam-base",
  type: "registry:lib",
  title: "Kolam base",
  description: "Shared tokens, motion helpers and keyframes every Kolam component needs.",
  files: [
    { path: "src/lib/kolam/utils.ts", type: "registry:lib", target: "@lib/kolam/utils.ts" },
    { path: "src/lib/kolam/motion.tsx", type: "registry:lib", target: "@lib/kolam/motion.tsx" },
    ...baseCss.files.map((f) => ({ path: f.repoPath, type: "registry:lib", target: f.target })),
  ],
  cssVars: baseCss.cssVars,
  ...(baseCss.css ? { css: baseCss.css } : {}),
  docs: "Adds motion-reduction handling for your whole app (prefers-reduced-motion).",
});

items.push({
  name: "kolam-floating",
  type: "registry:lib",
  title: "Kolam floating",
  description: "Floating UI positioning helpers used by popovers, menus and selects.",
  registryDependencies: ["utils", addr("kolam-base")],
  dependencies: [versioned("@floating-ui/react")],
  files: [{ path: "src/lib/kolam/floating.tsx", type: "registry:lib", target: "@lib/kolam/floating.tsx" }],
});

items.push({
  name: "kolam-theme",
  type: "registry:theme",
  title: "Kolam theme",
  description: "Kolam's full light/dark palette, chart colors, radius scale and font.",
  cssVars: themeCss.cssVars,
  docs: "Changes your whole app's look. Add DM Sans yourself, e.g. from Google Fonts.",
});

items.push({
  name: "all",
  type: "registry:item",
  title: "All Kolam components",
  description: "Every Kolam UI component in one install.",
  registryDependencies: [...catalog.keys()].map(addr),
});

for (const item of items) {
  for (const f of item.files ?? []) {
    if (!fs.existsSync(path.join(root, f.path))) throw new Error(`registry.mjs: file listed for "${item.name}" does not exist: ${f.path}`);
  }
}
const names = new Set();
for (const item of items) {
  if (names.has(item.name)) throw new Error(`registry.mjs: duplicate item name "${item.name}"`);
  names.add(item.name);
}

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "kolam-ui",
  homepage: "https://github.com/sarankirthic/kolam.ui",
  items,
};

fs.writeFileSync(path.join(root, "registry.json"), JSON.stringify(registry, null, 2) + "\n");
console.log(`Generated registry.json with ${items.length} items${ref ? ` (ref: ${ref})` : ""}`);
