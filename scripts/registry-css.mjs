// Splits src/index.css into the CSS payloads for the kolam-base and kolam-theme registry items.
// Pulled out as its own module so scripts/registry.mjs can import it, and so there's one place
// that has to stay in sync with src/index.css (checked by the determinism test in npm run registry).
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const css = fs.readFileSync(path.join(root, "src/index.css"), "utf8");
const cutoff = css.indexOf("/* Used by the app pages");
if (cutoff === -1) throw new Error('registry-css.mjs: "Used by the app pages" marker not found in src/index.css');
const shared = css.slice(0, cutoff);

/** Finds `selector { ... }` (one level of nesting allowed) and returns its body. */
function block(text, selector) {
  const start = text.indexOf(selector);
  if (start === -1) throw new Error(`registry-css.mjs: couldn't find "${selector}" in src/index.css`);
  const open = text.indexOf("{", start);
  let depth = 1,
    i = open + 1;
  while (depth > 0) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") depth--;
    i++;
  }
  return text.slice(open + 1, i - 1);
}

/** Every top-level `rule { ... }` whose keyword matches, in source order, each returned whole. */
function allBlocks(text, keyword) {
  const out = [];
  const re = new RegExp(`${keyword}[^{]*\\{`, "g");
  let m;
  while ((m = re.exec(text))) {
    let depth = 1,
      i = m.index + m[0].length;
    while (depth > 0) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}") depth--;
      i++;
    }
    out.push(text.slice(m.index, i));
  }
  return out;
}

/** `--name: value;` (value may itself contain balanced parens/commas, but not braces) from a declarations block. */
function declarations(body) {
  const out = new Map();
  for (const m of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) out.set(m[1], m[2].trim());
  return out;
}

const rootVars = declarations(block(shared, ":root {"));
const darkVars = declarations(block(shared, ".dark {"));
const themeVars = declarations(block(shared, "@theme {"));
const themeInlineVars = declarations(block(shared, "@theme inline {"));

const BASE_TOKENS = [
  "field",
  "highlight",
  "success",
  "warning",
  "edge",
  "lit",
  "glow",
  "raised",
  "popup-shadow",
  "code-keyword",
  "code-string",
  "destructive-foreground",
  "chart-6",
  "chart-7",
  "chart-8",
];
const BASE_THEME_EXTRA = ["shadow-raised", "shadow-popup", "ease-spring", "ease-glide"];

// Keys are bare names ("field", not "--field"): the shadcn CLI adds the "--" itself when it
// writes these into :root/.dark/@theme, and when it derives a --color-<name> utility for each
// light/dark token. A key that already had "--" produced "var(----field)" in testing.
function pick(map, names) {
  const out = {};
  for (const name of names) {
    if (!map.has(name)) throw new Error(`registry-css.mjs: expected "--${name}" in src/index.css, not found`);
    out[name] = map.get(name);
  }
  return out;
}

const baseLight = pick(rootVars, BASE_TOKENS);
const baseDark = pick(darkVars, BASE_TOKENS);
const baseTheme = {
  ...pick(themeVars, ["ease-spring", "ease-glide"]),
  ...pick(themeInlineVars, [...[...themeInlineVars.keys()].filter((k) => k.startsWith("animate-")), "shadow-raised", "shadow-popup"]),
};

const themeTokens = [...rootVars.keys()].filter((k) => !BASE_TOKENS.includes(k));
const themeLight = pick(rootVars, themeTokens);
const themeDark = pick(darkVars, themeTokens.filter((k) => darkVars.has(k)));
const themeTheme = {
  ...pick(themeVars, [...themeVars.keys()].filter((k) => !["ease-spring", "ease-glide"].includes(k))),
  ...pick(themeInlineVars, ["font-sans"]),
};

const components = block(shared, "@layer components {");

/** `selector { decls }`, flat (no nested rules), as the registry schema's "css" record wants it. */
function flatRules(bodyText) {
  const cleaned = bodyText.replace(/\/\*[\s\S]*?\*\//g, "");
  const out = {};
  for (const m of cleaned.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = m[1].replace(/\s+/g, " ").trim();
    if (!selector) continue;
    const decls = {};
    for (const d of m[2].matchAll(/([\w-]+):\s*([^;]+);/g)) decls[d[1]] = d[2].replace(/\s+/g, " ").trim();
    out[selector] = decls;
  }
  return out;
}

/** One `"@keyframes <name>": { ... }"` entry per keyframes block, in source order. */
function keyframesEntries(text) {
  const out = {};
  for (const b of allBlocks(text, "@keyframes")) {
    const name = b.match(/@keyframes\s+([\w-]+)/)[1];
    out[`@keyframes ${name}`] = flatRules(b.slice(b.indexOf("{") + 1, -1));
  }
  return out;
}

export function buildRegistryCss() {
  return {
    baseCss: {
      cssVars: { light: baseLight, dark: baseDark, theme: baseTheme },
      css: {
        "@layer components": flatRules(components),
        ...keyframesEntries(shared),
      },
      // @property and the prefers-reduced-motion query aren't reliably carried by the "css"
      // record, so they ship as a plain file (src/lib/kolam/base-properties.css) instead.
      files: [{ repoPath: "src/lib/kolam/base-properties.css", target: "@lib/kolam/base-properties.css" }],
    },
    themeCss: {
      cssVars: { light: themeLight, dark: themeDark, theme: themeTheme },
    },
  };
}
