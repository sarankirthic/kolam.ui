"use client";
import { cloneElement, type ReactElement, useMemo, useRef } from "react";
import { TbDownload } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { cn } from "@/lib/utils";

/* QR encoder: byte mode, versions 1 to 20. "medium" survives 15% damage, "high" survives 30%, which leaves room for a logo. */
const LEVELS = {
  medium: {
    bits: 0,
    ecc: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26],
    blocks: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16],
  },
  high: {
    bits: 2,
    ecc: [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28],
    blocks: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25],
  },
};
const rawBits = (v: number) => {
  let r = (16 * v + 128) * v + 64;
  if (v >= 2) {
    const n = Math.floor(v / 7) + 2;
    r -= (25 * n - 10) * n - 55;
    if (v >= 7) r -= 36;
  }
  return r;
};
const gfMul = (x: number, y: number) => {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
};
export function encodeQR(text: string, level: keyof typeof LEVELS = "medium"): boolean[][] {
  const { bits: levelBits, ecc: QR_ECC, blocks: QR_BLOCKS } = LEVELS[level];
  const bytes = [...new TextEncoder().encode(text)];
  let ver = 1;
  const capacity = (v: number) => Math.floor(rawBits(v) / 8) - QR_ECC[v] * QR_BLOCKS[v];
  while (ver <= 20 && 4 + (ver < 10 ? 8 : 16) + bytes.length * 8 > capacity(ver) * 8) ver++;
  if (ver > 20) throw new RangeError("Text is too long for this QR code");
  const bits: number[] = [];
  const put = (v: number, n: number) => {
    for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1);
  };
  const cap = capacity(ver);
  put(4, 4);
  put(bytes.length, ver < 10 ? 8 : 16);
  bytes.forEach((b) => put(b, 8));
  put(0, Math.min(4, cap * 8 - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let p = 0xec; bits.length < cap * 8; p ^= 0xec ^ 0x11) put(p, 8);
  const data = Array.from({ length: cap }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(""), 2));

  const nb = QR_BLOCKS[ver],
    ecc = QR_ECC[ver],
    total = Math.floor(rawBits(ver) / 8),
    short = nb - (total % nb),
    len = Math.floor(total / nb);
  const div = Array(ecc).fill(0);
  div[ecc - 1] = 1;
  for (let i = 0, root = 1; i < ecc; i++, root = gfMul(root, 2))
    for (let j = 0; j < ecc; j++) {
      div[j] = gfMul(div[j], root);
      if (j + 1 < ecc) div[j] ^= div[j + 1];
    }
  const blocks: number[][] = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const d = data.slice(k, k + len - ecc + (i < short ? 0 : 1));
    k += d.length;
    const rem: number[] = Array(ecc).fill(0);
    for (const b of d) {
      const f = b ^ rem.shift()!;
      rem.push(0);
      div.forEach((c, j) => {
        rem[j] ^= gfMul(c, f);
      });
    }
    if (i < short) d.push(-1);
    blocks.push([...d, ...rem]);
  }
  const words: number[] = [];
  for (let i = 0; i < blocks[0].length; i++) for (const b of blocks) if (b[i] >= 0) words.push(b[i]);

  const n = ver * 4 + 17;
  const m = Array.from({ length: n }, () => Array<boolean>(n).fill(false)),
    fixed = m.map((r) => r.map(() => false));
  const set = (x: number, y: number, v: boolean) => {
    if (x >= 0 && y >= 0 && x < n && y < n) {
      m[y][x] = v;
      fixed[y][x] = true;
    }
  };
  for (let i = 0; i < n; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [n - 4, 3],
    [3, n - 4],
  ])
    for (let y = -4; y <= 4; y++)
      for (let x = -4; x <= 4; x++) {
        const d = Math.max(Math.abs(x), Math.abs(y));
        set(cx + x, cy + y, d !== 2 && d !== 4);
      }
  if (ver > 1) {
    const c = Math.floor(ver / 7) + 2,
      step = Math.ceil((ver * 4 + 4) / (c * 2 - 2)) * 2,
      pos = [6];
    for (let p = n - 7; pos.length < c; p -= step) pos.splice(1, 0, p);
    pos.forEach((x, i) =>
      pos.forEach((y, j) => {
        if ((!i && !j) || (!i && j === c - 1) || (i === c - 1 && !j)) return;
        for (let a = -2; a <= 2; a++)
          for (let b = -2; b <= 2; b++) set(x + a, y + b, Math.max(Math.abs(a), Math.abs(b)) !== 1);
      }),
    );
  }
  if (ver >= 7) {
    let r = ver;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (ver << 12) | r;
    for (let i = 0; i < 18; i++) {
      const v = ((b >>> i) & 1) === 1,
        p = n - 11 + (i % 3),
        q = Math.floor(i / 3);
      set(p, q, v);
      set(q, p, v);
    }
  }
  const format = (mask: number) => {
    const data = (levelBits << 3) | mask;
    let r = data;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const f = ((data << 10) | r) ^ 0x5412,
      g = (i: number) => ((f >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, g(i));
    set(8, 7, g(6));
    set(8, 8, g(7));
    set(7, 8, g(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i));
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, g(i));
    set(8, n - 8, true);
  };
  format(0);
  let k = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let s = 0; s < n; s++)
      for (let j = 0; j < 2; j++) {
        const x = right - j,
          y = ((right + 1) & 2) === 0 ? n - 1 - s : s;
        if (!fixed[y][x] && k < words.length * 8) {
          m[y][x] = ((words[k >>> 3] >>> (7 - (k & 7))) & 1) === 1;
          k++;
        }
      }
  }
  const masks = [
    (x: number, y: number) => (x + y) % 2,
    (_: number, y: number) => y % 2,
    (x: number) => x % 3,
    (x: number, y: number) => (x + y) % 3,
    (x: number, y: number) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
    (x: number, y: number) => ((x * y) % 2) + ((x * y) % 3),
    (x: number, y: number) => (((x * y) % 2) + ((x * y) % 3)) % 2,
    (x: number, y: number) => (((x + y) % 2) + ((x * y) % 3)) % 2,
  ];
  const flip = (i: number) => {
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) if (!fixed[y][x] && masks[i](x, y) === 0) m[y][x] = !m[y][x];
  };
  const penalty = () => {
    let p = 0,
      dark = 0;
    for (const at of [(a: number, b: number) => m[a][b], (a: number, b: number) => m[b][a]])
      for (let a = 0; a < n; a++) {
        let run = 0,
          s = "";
        for (let b = 0; b < n; b++) {
          s += at(a, b) ? 1 : 0;
          run = b && at(a, b) === at(a, b - 1) ? run + 1 : 1;
          if (run === 5) p += 3;
          else if (run > 5) p++;
        }
        for (const f of ["10111010000", "00001011101"])
          for (let i = s.indexOf(f); i >= 0; i = s.indexOf(f, i + 1)) p += 40;
      }
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        if (m[y][x]) dark++;
        if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3;
      }
    return p + Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10;
  };
  let best = 0,
    low = Infinity;
  for (let i = 0; i < 8; i++) {
    flip(i);
    format(i);
    const p = penalty();
    if (p < low) {
      low = p;
      best = i;
    }
    flip(i);
  }
  flip(best);
  format(best);
  return m;
}

export type QRShape = "square" | "rounded" | "dots";
/** Draws the code as one path, leaving out the corner eyes and anything the logo covers. */
function draw(m: boolean[][], shape: QRShape, hole: number) {
  const n = m.length,
    from = (n - hole) / 2,
    to = from + hole;
  const eye = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const dark = (x: number, y: number) => !!m[y]?.[x] && !eye(x, y) && !(x >= from && x < to && y >= from && y < to);
  let path = "";
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (!dark(x, y)) continue;
      if (shape === "square") path += `M${x} ${y}h1v1h-1z`;
      else if (shape === "dots") path += `M${x} ${y + 0.5}a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0z`;
      else {
        // Round a corner only where both neighbours are empty, so runs join up.
        const l = dark(x - 1, y),
          r = dark(x + 1, y),
          t = dark(x, y - 1),
          b = dark(x, y + 1);
        const tl = !t && !l,
          tr = !t && !r,
          br = !b && !r,
          bl = !b && !l;
        path += `M${x + (tl ? 0.5 : 0)} ${y}H${x + (tr ? 0.5 : 1)}${tr ? "q.5 0 .5 .5" : ""}V${y + (br ? 0.5 : 1)}${br ? "q0 .5 -.5 .5" : ""}H${x + (bl ? 0.5 : 0)}${bl ? "q-.5 0 -.5 -.5" : ""}V${y + (tl ? 0.5 : 0)}${tl ? "q0 -.5 .5 -.5" : ""}z`;
      }
    }
  return path;
}
const box = (x: number, y: number, size: number, r: number) =>
  `M${x + r} ${y}h${size - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${size - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - size}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - size}a${r} ${r} 0 0 1 ${r} ${-r}z`;

/** A QR code drawn in the browser, with an optional logo in the middle. */
export function QRCode({
  value,
  size = 176,
  label,
  logo,
  shape = "square",
  color = "#171717",
  eyeColor = color,
  background = "#ffffff",
  download,
  className,
}: {
  value: string;
  size?: number;
  label?: string;
  /** An icon element, or the address of an image. The code switches to stronger error correction to make room. */
  logo?: ReactElement | string;
  shape?: QRShape;
  /** Keep this much darker than the background, or phones may not read it. */
  color?: string;
  eyeColor?: string;
  background?: string;
  /** File name. Adds buttons that save the code. */
  download?: string;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const { path, eyes, n, hole } = useMemo(() => {
    const m = encodeQR(value, logo ? "high" : "medium"),
      n = m.length;
    // An odd width keeps the gap centered on the grid.
    const hole = logo ? Math.floor((n * 0.21) / 2) * 2 + 1 : 0;
    const r = shape === "square" ? 0 : 2;
    const eyes = [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ]
      .map(([x, y]) => box(x, y, 7, r) + box(x + 1, y + 1, 5, r * 0.6) + box(x + 2, y + 2, 3, r * 0.45))
      .join("");
    return { path: draw(m, shape, hole), eyes, n, hole };
  }, [value, logo, shape]);

  const save = async (type: "svg" | "png") => {
    const copy = svg.current!.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    let blob = new Blob([copy.outerHTML], { type: "image/svg+xml" });
    if (type === "png") {
      const source = URL.createObjectURL(blob),
        image = new Image(),
        canvas = document.createElement("canvas");
      image.src = source;
      await image.decode();
      canvas.width = canvas.height = 1024;
      const context = canvas.getContext("2d")!;
      context.imageSmoothingEnabled = shape !== "square";
      context.drawImage(image, 0, 0, 1024, 1024);
      URL.revokeObjectURL(source);
      blob = await new Promise((done) => canvas.toBlob((b) => done(b!), "image/png"));
    }
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: `${download}.${type}` }).click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  // The logo sits inside the gap with a little air around it.
  const room = hole - 2,
    at = (n - room) / 2;
  const place = { x: at, y: at, width: room, height: room };
  return (
    <div className={cn("inline-grid justify-items-center gap-2", className)}>
      <svg
        ref={svg}
        role="img"
        aria-label={label ?? `QR code for ${value}`}
        width={size}
        height={size}
        viewBox={`-4 -4 ${n + 8} ${n + 8}`}
        shapeRendering={shape === "square" ? "crispEdges" : undefined}
        style={{ color }}
        className="rounded-lg shadow-raised"
      >
        <rect x={-4} y={-4} width={n + 8} height={n + 8} fill={background} />
        <g key={value + shape} className="animate-fade">
          <path d={path} fill={color} />
          <path d={eyes} fill={eyeColor} fillRule="evenodd" />
        </g>
        {typeof logo === "string" ? (
          <image href={logo} {...place} preserveAspectRatio="xMidYMid meet" />
        ) : (
          logo && (
            <g shapeRendering="auto">
              {cloneElement(logo as ReactElement<Record<string, unknown>>, { ...place, size: room })}
            </g>
          )
        )}
      </svg>
      {download && (
        <div className="flex gap-1">
          {(["svg", "png"] as const).map((type) => (
            <Button key={type} variant="ghost" size="sm" onClick={() => void save(type)}>
              <TbDownload />
              {type.toUpperCase()}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
