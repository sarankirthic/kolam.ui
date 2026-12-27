/** Reads maths typed as plain text, such as "5e^(-30u) + 0.3 sin(12 pi x)", and typesets it as MathML. Runs nothing. */
export type MathNode =
  | { kind: "number"; value: number }
  | { kind: "name"; name: string; sub?: string }
  | { kind: "call"; name: string; args: MathNode[] }
  | { kind: "binary"; op: "+" | "-" | "*" | "/" | "^"; left: MathNode; right: MathNode }
  | { kind: "negate"; value: MathNode };

/** A mistake in the text, and how far along it is. */
export class MathError extends Error {
  at: number;
  constructor(message: string, at: number) {
    super(message);
    this.name = "MathError";
    this.at = at;
  }
}

const FUNCTIONS: Record<string, [least: number, most: number]> = {
  sin: [1, 1],
  cos: [1, 1],
  tan: [1, 1],
  exp: [1, 1],
  ln: [1, 1],
  sqrt: [1, 1],
  abs: [1, 1],
  min: [2, 8],
  max: [2, 8],
};
const GREEK: Record<string, string> = {
  alpha: "α", beta: "β", theta: "θ", lambda: "λ", mu: "μ", pi: "π", sigma: "σ", tau: "τ", phi: "φ", omega: "ω",
};
const own = (table: object, key: string) => Object.hasOwn(table, key);
const LONGEST = 500;

type Token = { type: "number" | "name" | "sign" | "end"; text: string; at: number };

function split(text: string): Token[] {
  const out: Token[] = [];
  // A comma belongs to a subscript only when no space follows it: K_n,k is one name, max(K_n, k) is two.
  const next = /\s*(?:(\d+\.?\d*|\.\d+)|([A-Za-z]+(?:_[A-Za-z0-9]+(?:,[A-Za-z0-9]+)*)?)|([-+*/^(),]))/y;
  const end = text.trimEnd().length;
  while (next.lastIndex < end) {
    const from = next.lastIndex;
    const found = next.exec(text);
    if (!found) {
      const at = from + text.slice(from).search(/\S/);
      throw new MathError(`"${String.fromCodePoint(text.codePointAt(at)!)}" can't be used here.`, at);
    }
    const word = found[1] ?? found[2] ?? found[3];
    out.push({ type: found[1] ? "number" : found[2] ? "name" : "sign", text: word, at: next.lastIndex - word.length });
  }
  out.push({ type: "end", text: "", at: end });
  return out;
}

/** Throws a MathError that says what is wrong in plain words. */
export function parseMath(text: string): MathNode {
  if (text.length > LONGEST) throw new MathError(`Keep it under ${LONGEST} characters.`, LONGEST);
  const tokens = split(text);
  let i = 0;
  const is = (sign: string) => tokens[i].type === "sign" && tokens[i].text === sign;
  const take = (sign: string) => is(sign) && !!++i;
  const close = (opened: number) => {
    if (take(")")) return;
    if (tokens[i].type === "end") throw new MathError("A bracket is never closed.", opened);
    throw new MathError(`"${tokens[i].text}" can't be used here.`, tokens[i].at);
  };

  const sum = (): MathNode => {
    let left = product();
    while (is("+") || is("-")) {
      const op = tokens[i++].text as "+" | "-";
      left = { kind: "binary", op, left, right: product() };
    }
    return left;
  };
  const product = (): MathNode => {
    // A minus in front covers the whole product: -30u is -(30u).
    if (take("-")) return { kind: "negate", value: product() };
    let left = power();
    for (;;) {
      if (is("*") || is("/")) {
        const op = tokens[i++].text as "*" | "/";
        left = { kind: "binary", op, left, right: signed() };
      } else if (tokens[i].type === "name" || is("(")) left = { kind: "binary", op: "*", left, right: power() };
      else if (tokens[i].type === "number") throw new MathError(`Put a sign before "${tokens[i].text}".`, tokens[i].at);
      else return left;
    }
  };
  const signed = (): MathNode => (take("-") ? { kind: "negate", value: signed() } : power());
  const power = (): MathNode => {
    const base = atom();
    // The exponent may start with a minus and may hold another power: 2^-x^2.
    return take("^") ? { kind: "binary", op: "^", left: base, right: signed() } : base;
  };
  const atom = (): MathNode => {
    const token = tokens[i++];
    if (token.type === "number") return { kind: "number", value: Number(token.text) };
    if (token.type === "name") {
      const [name, sub] = token.text.split("_");
      if (own(FUNCTIONS, name) && !sub) {
        const opened = tokens[i].at;
        if (!take("(")) throw new MathError(`Write ${name} with brackets, such as ${name}(x).`, token.at);
        const args = [sum()];
        while (take(",")) args.push(sum());
        close(opened);
        const [least, most] = FUNCTIONS[name];
        if (args.length < least || args.length > most)
          throw new MathError(`${name} needs ${most === 1 ? "one value" : `${least} to ${most} values`}.`, token.at);
        return { kind: "call", name, args };
      }
      if (name.length > 1 && !own(GREEK, name)) throw new MathError(`"${name}" isn't a known name.`, token.at);
      return sub ? { kind: "name", name, sub } : { kind: "name", name };
    }
    if (token.text === "(") {
      const inner = sum();
      close(token.at);
      return inner;
    }
    throw new MathError(token.type === "end" ? "Something is missing at the end." : `"${token.text}" can't be used here.`, token.at);
  };

  if (tokens[0].type === "end") throw new MathError("Type an equation.", 0);
  const node = sum();
  if (tokens[i].type !== "end")
    throw new MathError(is(")") ? "There is a closing bracket too many." : `"${tokens[i].text}" can't be used here.`, tokens[i].at);
  return node;
}

const mo = (sign: string) => `<mo>${sign}</mo>`;
const thin = '<mspace width="0.17em"/>';
const brackets = (inner: string) => `<mrow>${mo("(")}${inner}${mo(")")}</mrow>`;
const hasCall = (n: MathNode): boolean =>
  n.kind === "call" || (n.kind === "binary" && (hasCall(n.left) || hasCall(n.right))) || (n.kind === "negate" && hasCall(n.value));
const strength = (n: MathNode) =>
  n.kind === "binary" ? { "+": 1, "-": 1, "*": 2, "/": 2, "^": 4 }[n.op] : n.kind === "negate" ? 1.5 : n.kind === "call" ? 3 : 5;
/** "3 · 4" and "3 · ½" need the dot. "3x" doesn't. */
const needsDot = (n: MathNode): boolean =>
  n.kind === "number" || (n.kind === "binary" && (n.op === "/" || ((n.op === "*" || n.op === "^") && needsDot(n.left))));

/** `least` is how tightly it must hold together to go without brackets. `followed` means something is multiplied straight after it. */
function draw(n: MathNode, least = 0, followed = false): string {
  if (strength(n) < least) return brackets(draw(n));
  switch (n.kind) {
    case "number":
      return `<mn>${n.value}</mn>`;
    case "name": {
      const name = `<mi>${GREEK[n.name] ?? n.name}</mi>`;
      if (!n.sub) return name;
      const sub = n.sub.split(",").map((s) => (/^\d+$/.test(s) ? `<mn>${s}</mn>` : `<mi>${s}</mi>`));
      return `<msub>${name}<mrow>${sub.join(mo(","))}</mrow></msub>`;
    }
    case "negate":
      return `<mrow>${mo("−")}${draw(n.value, 2, followed)}</mrow>`;
    case "call": {
      const inside = n.args.map((a) => draw(a)).join(mo(","));
      if (n.name === "abs") return `<mrow>${mo("|")}${inside}${mo("|")}</mrow>`;
      if (n.name === "sqrt") return `<msqrt>${inside}</msqrt>`;
      const plain = n.args.length === 1 && !followed && strength(n.args[0]) >= 2 && !hasCall(n.args[0]);
      return `<mrow>${thin}<mi>${n.name}</mi>${plain ? thin + inside : brackets(inside)}</mrow>`;
    }
    case "binary":
      if (n.op === "/") return `<mfrac><mrow>${draw(n.left)}</mrow><mrow>${draw(n.right)}</mrow></mfrac>`;
      if (n.op === "^") return `<msup>${draw(n.left, 5)}<mrow>${draw(n.right)}</mrow></msup>`;
      if (n.op === "*")
        return `<mrow>${draw(n.left, 2, true)}${mo(needsDot(n.right) ? "·" : "&#x2062;")}${draw(n.right, 2, followed)}</mrow>`;
      return `<mrow>${draw(n.left, 1)}${mo(n.op === "-" ? "−" : "+")}${draw(n.right, 2)}</mrow>`;
  }
}

/** A whole <math> element as text. Safe to use as HTML: it only ever holds numbers and known names. */
export function toMathML(node: MathNode, lead?: MathNode) {
  // Only a maths font can stretch a bracket around a fraction. These come with macOS, Windows and most Linux systems.
  const font = "font-family:'STIX Two Math','Cambria Math','Latin Modern Math','Noto Sans Math',math";
  return `<math xmlns="http://www.w3.org/1998/Math/MathML" displaystyle="true" style="${font}">${lead ? draw(lead) + mo("=") : ""}${draw(node)}</math>`;
}
