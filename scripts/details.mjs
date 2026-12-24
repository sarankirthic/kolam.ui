// Reads each component's source and writes src/demos/details.json, which fills the details panel.
// Run it after changing a component's props: npm run details
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const dir = path.join(root, "src/components/ui/kolam");
const singles = fs.readdirSync(dir).filter((file) => file.endsWith(".tsx")).map((file) => file.replace(".tsx", ""));
// A component made of several files lives in a folder, with its main file named after it.
const plain = (name) => name.toLowerCase().replaceAll("-", "");
const folders = {};
for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const list = fs.readdirSync(path.join(dir, entry.name), { recursive: true }).map(String).filter((f) => /\.(tsx?|css)$/.test(f)).sort();
  folders[entry.name] = { list, main: list.find((f) => plain(f.replace(".tsx", "")) === plain(entry.name)) };
}
const ids = [...singles, ...Object.keys(folders)];
const parse = (file) => ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const files = Object.fromEntries(ids.map((id) => [id, parse(path.join(dir, folders[id] ? `${id}/${folders[id].main}` : `${id}.tsx`))]));
const extra = Object.fromEntries(Object.entries(folders).map(([id, { list }]) => [id, list.filter((f) => /tsx?$/.test(f)).map((f) => parse(path.join(dir, id, f)))]));

const types = {};
const objects = {};
for (const file of [...Object.values(files), ...Object.values(extra).flat()])
  for (const node of file.statements) {
    if (ts.isTypeAliasDeclaration(node)) types[node.name.text] = node.type;
    if (ts.isInterfaceDeclaration(node)) types[node.name.text] = node;
    if (ts.isVariableStatement(node))
      for (const d of node.declarationList.declarations)
        if (d.initializer && ts.isObjectLiteralExpression(d.initializer))
          objects[d.name.getText()] = d.initializer.properties.map((p) => JSON.stringify(p.name?.text ?? p.name?.getText()));
  }

// "keyof typeof sizes" says little, so spell out the choices.
const spell = (text) => text.replace(/keyof typeof (\w+)/g, (all, name) => objects[name]?.join(" | ") ?? all);
const tidy = (text) => spell(text).replace(/\s+/g, " ").replace(/^\| /, "").replace(/; \}/g, " }");
const strings = (type) => (ts.isUnionTypeNode(type) ? type.types : [type]).map((t) => t.literal?.text);

/** Lists the members of a props type, following aliases, intersections, Omit and Pick. */
function members(type, out = { props: new Map(), native: null }) {
  if (ts.isParenthesizedTypeNode(type)) return members(type.type, out);
  if (ts.isInterfaceDeclaration(type)) {
    for (const clause of type.heritageClauses ?? []) for (const t of clause.types) reference(t.expression.getText(), t.typeArguments ?? [], out);
    addMembers(type.members, out);
  } else if (ts.isIntersectionTypeNode(type)) type.types.forEach((part) => members(part, out));
  else if (ts.isTypeLiteralNode(type)) {
    addMembers(type.members, out);
  } else if (ts.isTypeReferenceNode(type)) reference(type.typeName.getText(), type.typeArguments ?? [], out);
  return out;
}
function addMembers(list, out) {
  for (const m of list) if (m.name) out.props.set(m.name.text, { type: m.type ? tidy(m.type.getText()) : "", required: !m.questionToken });
}
function reference(name, args, out) {
  if (name === "Omit" || name === "Pick") {
    const inner = members(args[0]), keys = strings(args[1]);
    for (const [key, value] of inner.props) if (keys.includes(key) === (name === "Pick")) out.props.set(key, value);
    out.native ??= name === "Omit" ? inner.native : null;
  } else if (/ComponentProps/.test(name)) {
    if (ts.isLiteralTypeNode(args[0])) out.native ??= args[0].literal.text;
  } else if (types[name]) members(types[name], out);
}

function imports(id) {
  const packages = new Set(), locals = new Set(), styles = new Set();
  for (const node of [files[id], ...(extra[id] ?? [])].flatMap((file) => [...file.statements])) {
    if (!ts.isImportDeclaration(node)) continue;
    const from = node.moduleSpecifier.text;
    if (from.startsWith("@/")) locals.add(from);
    else if (from.startsWith(".")) !folders[id] && styles.add(from.slice(2));
    else if (from !== "react" && from !== "react-dom") packages.add(from.startsWith("@") ? from.split("/").slice(0, 2).join("/") : from.split("/")[0]);
  }
  return { packages, locals, styles };
}
const libPackages = {
  "@/lib/utils": ["clsx", "tailwind-merge"],
  "@/lib/kolam/utils": [],
  "@/lib/kolam/floating": ["@floating-ui/react"],
  "@/lib/kolam/motion": ["clsx", "tailwind-merge"],
};
const libFiles = {
  "@/lib/utils": "src/lib/utils.ts",
  "@/lib/kolam/utils": "src/lib/kolam/utils.ts",
  "@/lib/kolam/floating": "src/lib/kolam/floating.tsx",
  "@/lib/kolam/motion": "src/lib/kolam/motion.tsx",
};

const details = {};
for (const id of ids) {
  const packages = new Set(), needed = new Set([id]), libs = new Set();
  for (const current of needed) {
    const found = imports(current);
    found.packages.forEach((p) => packages.add(p));
    found.styles.forEach((s) => libs.add(`src/components/ui/kolam/${s}`));
    for (const local of found.locals) {
      if (local.startsWith("@/components/ui/kolam/")) {
        const name = local.split("/").pop();
        // Plain data files, such as the India shapes, sit next to the components.
        if (files[name]) needed.add(name);
        else libs.add(`src/components/ui/kolam/${name}.ts`);
      }
      else {
        libs.add(libFiles[local]);
        libPackages[local]?.forEach((p) => packages.add(p));
        if (local === "@/lib/kolam/motion") libs.add(libFiles["@/lib/utils"]);
      }
    }
  }
  const parts = [];
  let doc;
  for (const statement of files[id].statements) {
    if (!statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    let node = statement;
    if (ts.isVariableStatement(statement)) {
      const d = statement.declarationList.declarations[0], init = d.initializer;
      // forwardRef(function Name(...) {}) counts as a component.
      if (init && ts.isCallExpression(init) && /forwardRef/.test(init.expression.getText())) {
        node = init.arguments[0];
        if (!node.parameters[0].type) node = { ...node, name: d.name, parameters: [{ ...node.parameters[0], name: node.parameters[0].name, type: init.typeArguments[1] }], forwarded: true };
      } else if (init && ts.isArrowFunction(init) && init.parameters[0]?.type) {
        // Plain functions such as toast({ ... }) count when they take an options object.
        const t = init.parameters[0].type, { props } = members(ts.isUnionTypeNode(t) ? t.types[0] : t);
        if (props.size) parts.push({ name: `${d.name.getText()}()`, props: [...props].map(([name, p]) => ({ name, type: p.type, required: p.required || undefined })) });
        continue;
      }
    }
    if (!(node.forwarded || ts.isFunctionDeclaration(node)) || !/^[A-Z]/.test(node.name.text)) continue;
    const param = node.parameters[0];
    const found = param?.type ? members(param.type) : { props: new Map(), native: null };
    const defaults = {};
    if (param && ts.isObjectBindingPattern(param.name))
      for (const e of param.name.elements) if (e.initializer) defaults[(e.propertyName ?? e.name).getText()] = tidy(e.initializer.getText());
    // Defaults may also be read inside: const { size = 4 } = props.
    for (const s of node.body?.statements ?? [])
      if (ts.isVariableStatement(s))
        for (const d of s.declarationList.declarations)
          if (ts.isObjectBindingPattern(d.name) && d.initializer?.getText() === param?.name.getText())
            for (const e of d.name.elements) if (e.initializer) defaults[(e.propertyName ?? e.name).getText()] = tidy(e.initializer.getText()).replace("NONE", "[]");
    if (!node.forwarded && node.name.text.toLowerCase() === id.replaceAll("-", "")) doc = ts.getJSDocCommentsAndTags(node)[0]?.comment;
    parts.push({
      name: node.name.text,
      native: found.native ?? undefined,
      props: [...found.props].map(([name, p]) => ({ name, type: p.type, required: p.required || undefined, default: defaults[name] })),
    });
  }
  details[id] = {
    packages: [...packages].sort(),
    files: [...[...needed].flatMap((n) => folders[n]?.list.map((f) => `src/components/ui/kolam/${n}/${f}`) ?? `src/components/ui/kolam/${n}.tsx`), ...[...libs].sort()],
    doc: typeof doc === "string" ? doc.replace(/\s+/g, " ") : undefined,
    parts,
  };
}
fs.writeFileSync(path.join(root, "src/demos/details.json"), JSON.stringify(details, null, 2) + "\n");
console.log(`Described ${ids.length} components`);
