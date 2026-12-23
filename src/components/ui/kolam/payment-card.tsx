"use client";

import * as React from "react";
import "./payment-card.css";

export type PaymentCardTheme = "moss" | "ember" | "ink" | "bone";

export interface PaymentCardProps extends Omit<React.ComponentPropsWithoutRef<"button">, "name" | "children"> {
  /** Digits, spaces allowed. 15-digit numbers group 4-6-5. */
  number: string;
  holder: string;
  expiry: string;
  /** Without a code the card tilts but does not flip. */
  code?: string;
  issuer?: React.ReactNode;
  /** Network mark slot. Pass your own licensed SVG. */
  mark?: React.ReactNode;
  backNote?: React.ReactNode;
  theme?: PaymentCardTheme;
  /** Max lean in degrees. */
  maxTilt?: number;
  glare?: boolean;
  /** Any string. Same seed, same contour pattern. */
  seed?: string;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
}

type Spring = { x: number; v: number; to: number; k: number; c: number };
const spring = (x: number, k: number, c: number): Spring => ({ x, v: 0, to: x, k, c });

function group(raw: string) {
  const d = raw.replace(/\D/g, "");
  return d.length === 15 ? [d.slice(0, 4), d.slice(4, 10), d.slice(10)] : (d.match(/.{1,4}/g) ?? []);
}

/** Contour lines, unique per seed. Deterministic, so SSR-safe. */
function contours(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5;
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  };
  const [p1, p2, p3] = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const [f1, f2] = [0.9 + rnd() * 0.7, 2 + rnd() * 1.4];
  const paths: string[] = [];
  for (let i = 0; i < 30; i++) {
    const t = i / 29;
    let d = "";
    for (let x = -10; x <= 410; x += 14) {
      const u = (x / 400) * 6.28;
      const y =
        -50 +
        t * 350 +
        Math.sin(u * f1 + p1 + t * 1.8) * 34 +
        Math.sin(u * f2 + p2 - t * 2.6) * 13 * Math.sin(t * 3.14 + p3);
      d += `${d ? "L" : "M"}${x} ${y.toFixed(1)}`;
    }
    paths.push(d);
  }
  return paths;
}

export const PaymentCard = React.forwardRef<HTMLButtonElement, PaymentCardProps>(function PaymentCard(
  {
    number,
    holder,
    expiry,
    code,
    issuer,
    mark,
    backNote,
    theme = "moss",
    maxTilt = 14,
    glare = true,
    seed,
    defaultFlipped = false,
    onFlippedChange,
    className,
    onClick,
    onPointerMove,
    onPointerLeave,
    ...rest
  },
  ref,
) {
  const body = React.useRef<HTMLSpanElement>(null);
  const frame = React.useRef(0);
  const last = React.useRef(0);
  const [flipped, setFlipped] = React.useState(defaultFlipped);
  const s = React.useRef({
    rx: spring(0, 170, 17),
    ry: spring(0, 170, 17),
    turn: spring(defaultFlipped ? 180 : 0, 120, 16),
    lit: spring(0, 120, 22),
  }).current;

  const groups = React.useMemo(() => group(number), [number]);
  const lines = React.useMemo(() => contours(seed ?? holder + groups[groups.length - 1]), [seed, holder, groups]);

  const paint = () => {
    const st = body.current?.style;
    if (!st) return;
    st.setProperty("--rx", `${s.rx.x.toFixed(3)}deg`);
    st.setProperty("--ry", `${s.ry.x.toFixed(3)}deg`);
    st.setProperty("--turn", `${s.turn.x.toFixed(3)}deg`);
    st.setProperty("--lit", Math.max(0, s.lit.x).toFixed(3));
    // Glare slides against the lean.
    st.setProperty("--gx", (-s.ry.x / (maxTilt || 1)).toFixed(3));
    st.setProperty("--gy", (s.rx.x / (maxTilt || 1)).toFixed(3));
  };

  const step = (now: number) => {
    const dt = Math.min(0.032, (now - last.current) / 1000);
    last.current = now;
    let moving = false;
    for (const q of Object.values(s)) {
      for (let i = 0; i < 4; i++) {
        q.v += ((q.to - q.x) * q.k - q.v * q.c) * (dt / 4);
        q.x += q.v * (dt / 4);
      }
      if (Math.abs(q.v) < 0.01 && Math.abs(q.to - q.x) < 0.005) {
        q.x = q.to;
        q.v = 0;
      } else moving = true;
    }
    paint();
    frame.current = moving ? requestAnimationFrame(step) : 0;
  };

  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const run = () => {
    if (calm()) {
      for (const q of Object.values(s)) {
        q.x = q.to;
        q.v = 0;
      }
      paint();
    } else if (!frame.current) {
      last.current = performance.now();
      frame.current = requestAnimationFrame(step);
    }
  };

  React.useEffect(() => {
    paint();
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const face = (side: "front" | "back", children: React.ReactNode) => (
    <span className="tc-face" data-slot={`payment-card-${side}`} data-side={side}>
      <svg className="tc-lines" viewBox="0 0 400 252" preserveAspectRatio="none">
        {lines.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
      {children}
      {glare && <span className="tc-glare" />}
    </span>
  );

  const lastFour = groups.join("").slice(-4);

  return (
    <button
      type="button"
      aria-label={
        flipped
          ? `Card ending ${lastFour}, back. Security code ${code}`
          : `Card ending ${lastFour}, ${holder}, expires ${expiry}` + (code ? ". Press to show security code" : "")
      }
      {...rest}
      ref={ref}
      data-slot="payment-card"
      data-theme={theme}
      data-flipped={flipped}
      className={["tc", className].filter(Boolean).join(" ")}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (e.pointerType === "touch" || calm()) return;
        const r = e.currentTarget.getBoundingClientRect();
        s.ry.to = ((e.clientX - r.left) / r.width - 0.5) * 2 * maxTilt;
        s.rx.to = -((e.clientY - r.top) / r.height - 0.5) * 2 * maxTilt;
        s.lit.to = 1;
        run();
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        s.rx.to = s.ry.to = s.lit.to = 0;
        run();
      }}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || !code) return;
        // Turn toward the side pressed. Keyboard presses (detail 0) go right.
        const r = e.currentTarget.getBoundingClientRect();
        const left = e.detail > 0 && e.clientX < r.left + r.width / 2;
        s.turn.to += left ? -180 : 180;
        setFlipped(!flipped);
        onFlippedChange?.(!flipped);
        run();
      }}
    >
      <span ref={body} className="tc-body" aria-hidden="true">
        <span className="tc-turn">
          {face(
            "front",
            <>
              <span className="tc-issuer">{issuer}</span>
              <span className="tc-mark">{mark}</span>
              <span className="tc-number">
                {groups.map((g, i) => (
                  <span key={i}>{g}</span>
                ))}
              </span>
              <span className="tc-meta">
                <span>{expiry}</span>
                <span>{holder}</span>
              </span>
            </>,
          )}
          {code &&
            face(
              "back",
              <>
                <span className="tc-stripe" />
                <span className="tc-sign">
                  <span className="tc-hand">{holder}</span>
                  <span className="tc-code">{code}</span>
                </span>
                <span className="tc-note">{backNote}</span>
              </>,
            )}
        </span>
      </span>
    </button>
  );
});
