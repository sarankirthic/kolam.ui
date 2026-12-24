// A Vite plugin that prepares what the playground needs at build time.
// - virtual:playground-demos  every demo as a file of its own, cut out of src/demos
// - virtual:site-icons        only the icons this site uses, so previews start without the full set
// - virtual:all-icons         the full set, as a copy so it never ends up in the main site's files
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const demoDir = path.join(root, "src/demos");
const read = (name) => fs.readFileSync(path.join(demoDir, name), "utf8");
const parse = (text) => ts.createSourceFile("demo.tsx", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

/** "./shared" means nothing outside src/demos, so spell it out. */
const absolute = (text) => text.replace(/(\bfrom\s+|\bimport\s*\(?\s*)(["'])\.\//g, "$1$2@/demos/");

const declared = (node) =>
  ts.isVariableStatement(node)
    ? node.declarationList.declarations.map((d) => d.name.getText())
    : node.name
      ? [node.name.text]
      : [];

/** Every name a piece of code reads, leaving out property and attribute names. */
function namesIn(node, out = new Set()) {
  if (ts.isIdentifier(node)) {
    const p = node.parent;
    const label =
      (ts.isPropertyAccessExpression(p) && p.name === node) ||
      (ts.isPropertyAssignment(p) && p.name === node) ||
      ts.isJsxAttribute(p);
    if (!label) out.add(node.text);
  }
  ts.forEachChild(node, (child) => void namesIn(child, out));
  return out;
}

function importLine(node, used) {
  const clause = node.importClause;
  if (!clause) return node.getText();
  const main = clause.name && used.has(clause.name.text) ? clause.name.text : "";
  const named = clause.namedBindings;
  if (named && ts.isNamespaceImport(named)) return used.has(named.name.text) ? node.getText() : "";
  const list = named ? named.elements.filter((e) => used.has(e.name.text)).map((e) => e.getText()) : [];
  if (!main && !list.length) return "";
  const what = [main, list.length && `{ ${list.join(", ")} }`].filter(Boolean).join(", ");
  return `import ${clause.isTypeOnly ? "type " : ""}${what} from ${node.moduleSpecifier.getText()};`;
}

/** The demo file behind `<AudioDemo />`, when the demo is only that. */
function wholeFile(name, imports, locals) {
  for (const node of imports) {
    const from = node.moduleSpecifier.text;
    if (!from.startsWith("./")) continue;
    if (node.importClause?.name?.text === name) return { file: from, exported: "default" };
    if (node.importClause?.namedBindings?.elements?.some((e) => e.name.text === name)) return { file: from, exported: name };
  }
  const lazy = locals.get(name)?.getText().match(/=\s*lazy\(\(\) => import\("(\.\/[\w-]+)"\)\)/);
  return lazy && { file: lazy[1], exported: "default" };
}

export function readDemos() {
  const out = {};
  for (const name of fs.readdirSync(demoDir).filter((f) => f.endsWith(".tsx"))) {
    const file = parse(read(name));
    const imports = file.statements.filter(ts.isImportDeclaration);
    const locals = new Map();
    for (const node of file.statements)
      if (!ts.isImportDeclaration(node)) for (const key of declared(node)) locals.set(key, node);
    const table = locals.get("demos")?.declarationList?.declarations[0].initializer;
    if (!table || !ts.isObjectLiteralExpression(table)) continue;

    for (const property of table.properties) {
      const id = property.name.text;
      const value = property.initializer;
      const alone =
        ts.isJsxSelfClosingElement(value) && !value.attributes.properties.length ? value.tagName.getText() : null;
      const other = alone && wholeFile(alone, imports, locals);
      if (other) {
        const text = absolute(read(`${other.file.slice(2)}.tsx`)).trim();
        out[id] = other.exported === "default" ? `${text}\n` : `${text}\n\nexport default ${other.exported};\n`;
        continue;
      }
      // Follow each name to its declaration, and that declaration's names in turn.
      const used = namesIn(value);
      const kept = new Set();
      for (const key of used) {
        const node = locals.get(key);
        if (!node || kept.has(node)) continue;
        kept.add(node);
        for (const more of namesIn(node)) used.add(more);
      }
      const isLocal = alone && locals.has(alone);
      out[id] =
        [
          imports.map((node) => importLine(node, used)).filter(Boolean).join("\n"),
          ...file.statements.filter((node) => kept.has(node)).map((node) => node.getText()),
          isLocal
            ? `export default ${alone};`
            : `export default function Demo() {\n  return ${value.getText()};\n}`,
        ]
          .filter(Boolean)
          .map(absolute)
          .join("\n\n") + "\n";
    }
  }
  return out;
}

function siteIcons() {
  const used = new Set();
  for (const name of fs.readdirSync(path.join(root, "src"), { recursive: true }).map(String))
    if (/\.tsx?$/.test(name))
      for (const [icon] of fs.readFileSync(path.join(root, "src", name), "utf8").matchAll(/\bTb[A-Z]\w*/g)) used.add(icon);
  // A word that only looks like an icon must not break the build.
  const real = fs.readFileSync(path.join(root, "node_modules/react-icons/tb/index.d.ts"), "utf8");
  const known = new Set([...real.matchAll(/\bTb[A-Z]\w*/g)].map(([icon]) => icon));
  return [...used].filter((icon) => known.has(icon)).sort();
}

export function playground() {
  let building = false;
  return {
    name: "kolam-playground",
    enforce: "pre",
    configResolved(config) {
      building = config.command === "build";
    },
    resolveId(id) {
      if (["virtual:playground-demos", "virtual:site-icons", "virtual:all-icons"].includes(id)) return `\0${id}`;
    },
    async load(id) {
      if (id === "\0virtual:playground-demos") {
        for (const name of fs.readdirSync(demoDir)) if (name.endsWith(".tsx")) this.addWatchFile(path.join(demoDir, name));
        return `export default ${JSON.stringify(readDemos())}`;
      }
      if (id === "\0virtual:site-icons") return `export { ${siteIcons().join(", ")} } from "react-icons/tb"`;
      if (id === "\0virtual:all-icons") {
        // The "?all" makes it a second copy. Sharing one would bring every icon into the main site.
        const from = building ? `${(await this.resolve("react-icons/tb")).id}?all` : "react-icons/tb";
        return `export * from ${JSON.stringify(from)}`;
      }
    },
  };
}
