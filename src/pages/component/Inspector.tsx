import {
  type PointerEvent as Pointer,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  TbArrowUpRight,
  TbBoxMultiple,
  TbColorPicker,
  TbCrosshair,
  TbPencil,
  TbPointer,
  TbRuler2,
  TbRulerMeasure,
  TbScribble,
  TbBoxModel2,
  TbTextSize,
  TbTrash,
  TbTypography,
} from "react-icons/tb";
import { IconButton } from "@/components/icon-button";
import { toast } from "@/components/ui/kolam/toast";
import { useSaved } from "@/layout/sidebar";
import { cn } from "@/lib/utils";

type Tool = "inspect" | "guides" | "type" | "color" | "select" | "arrow" | "pen" | "text";
type Point = { x: number; y: number };
type Note = { id: number; kind: "arrow" | "pen" | "text"; points: Point[]; text?: string };

const inspectTools: { id: Tool; name: string; key: string; icon: ReactNode }[] = [
  { id: "inspect", name: "Inspect", key: "i", icon: <TbBoxModel2 /> },
  { id: "guides", name: "Guides", key: "g", icon: <TbCrosshair /> },
  { id: "type", name: "Typography", key: "a", icon: <TbTypography /> },
  { id: "color", name: "Sample color", key: "p", icon: <TbColorPicker /> },
];
const noteTools: typeof inspectTools = [
  { id: "select", name: "Select", key: "v", icon: <TbPointer /> },
  { id: "arrow", name: "Arrow", key: "w", icon: <TbArrowUpRight /> },
  { id: "pen", name: "Pencil", key: "d", icon: <TbPencil /> },
  { id: "text", name: "Text", key: "t", icon: <TbTextSize /> },
];

/* ---- Reading the page ---- */

const pixel = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
/** Any CSS color as hex, by painting one pixel with it. */
const hex = (color: string) => {
  if (!pixel) return color;
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = color;
  pixel.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
  if (!a) return "none";
  const code = "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
  return a === 255 ? code : `${code} at ${Math.round((a / 255) * 100)}%`;
};
const round = (n: number) => Math.round(n * 10) / 10;
const sides = (s: CSSStyleDeclaration, name: "padding" | "margin") => {
  const r = (["Top", "Right", "Bottom", "Left"] as const).map((side) => round(parseFloat(s[`${name}${side}`]) || 0));
  if (!r.some(Boolean)) return null;
  return r.every((n) => n === r[0]) ? `${r[0]}` : r[0] === r[2] && r[1] === r[3] ? `${r[0]} ${r[1]}` : r.join(" ");
};
/** The color behind an element: its own fill, or the nearest one up the page. */
const fillOf = (el: Element | null): string => {
  for (; el; el = el.parentElement) {
    const color = hex(getComputedStyle(el).backgroundColor);
    if (color !== "none") return color;
  }
  return "none";
};
const hasText = (el: Element) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim());
const nameOf = (el: Element) => {
  const role = el.getAttribute("role"),
    tag = el.tagName.toLowerCase();
  return role ? `${tag}, ${role}` : tag;
};

type Row = [label: string, value: string | null, swatch?: boolean];
function describe(el: Element, tool: Tool): Row[] {
  const s = getComputedStyle(el),
    r = el.getBoundingClientRect();
  const own = hex(s.backgroundColor);
  if (tool === "type")
    return [
      ["Font", s.fontFamily.split(",")[0].replace(/["']/g, "")],
      ["Size", `${round(parseFloat(s.fontSize))}px`],
      ["Weight", s.fontWeight],
      ["Line height", s.lineHeight === "normal" ? "normal" : `${round(parseFloat(s.lineHeight))}px`],
      ["Spacing", s.letterSpacing === "normal" ? "0" : `${Math.round(parseFloat(s.letterSpacing) * 100) / 100}px`],
      ["Color", hex(s.color), true],
    ];
  if (tool === "color")
    return [
      ["Fill", fillOf(el), true],
      ["Text", el.textContent?.trim() || el instanceof SVGElement ? hex(s.color) : null, true],
      ["Border", parseFloat(s.borderTopWidth) ? hex(s.borderTopColor) : null, true],
    ];
  return [
    ["Size", `${round(r.width)} × ${round(r.height)}`],
    ["Padding", sides(s, "padding")],
    ["Margin", sides(s, "margin")],
    ["Gap", s.gap === "normal" ? null : s.gap.replace(/px/g, "")],
    ["Radius", s.borderRadius === "0px" ? null : s.borderRadius.replace(/px/g, "")],
    ["Text", hasText(el) ? `${round(parseFloat(s.fontSize))}px, ${s.fontWeight}` : null],
    ["Color", hasText(el) || el instanceof SVGElement ? hex(s.color) : null, true],
    ["Fill", own === "none" ? null : own, true],
  ];
}

/* ---- Rulers ---- */

function Ruler({ length, vertical }: { length: number; vertical?: boolean }) {
  let ticks = "";
  const labels: number[] = [];
  for (let at = 10; at < length; at += 10) {
    const size = at % 50 ? 4 : 9;
    ticks += vertical ? `M0 ${at + 0.5}h${size}` : `M${at + 0.5} 18v-${size}`;
    if (at % 50 === 0) labels.push(at);
  }
  return (
    <svg
      aria-hidden
      width={vertical ? 32 : length}
      height={vertical ? length : 18}
      className="pointer-events-none absolute top-0 left-0 animate-fade text-(--chart-2)"
    >
      <path d={ticks} stroke="currentColor" />
      {labels.map((n) => (
        <text
          key={n}
          x={vertical ? 11 : n}
          y={vertical ? n + 3 : 8}
          textAnchor={vertical ? "start" : "middle"}
          fontSize="9"
          fill="currentColor"
          className="font-mono"
        >
          {n}
        </text>
      ))}
    </svg>
  );
}

/* ---- Notes ---- */

const line = (p: Point[]) =>
  p.length < 3
    ? `M${p.map((q) => `${q.x} ${q.y}`).join("L")}`
    : `M${p[0].x} ${p[0].y}` +
      p
        .slice(1, -1)
        .map((q, i) => `Q${q.x} ${q.y} ${(q.x + p[i + 2].x) / 2} ${(q.y + p[i + 2].y) / 2}`)
        .join("");
const arrow = ([a, b]: Point[]) => {
  const turn = Math.atan2(b.y - a.y, b.x - a.x);
  const head = (by: number) => `${b.x - 12 * Math.cos(turn + by)} ${b.y - 12 * Math.sin(turn + by)}`;
  return `M${a.x} ${a.y}L${b.x} ${b.y}M${head(0.5)}L${b.x} ${b.y}L${head(-0.5)}`;
};

/**
 * Measuring and note tools laid over the preview. The readouts write to the page directly,
 * so moving the pointer costs no React work. With no tool picked, the component stays usable.
 */
export function Inspector({ stage, onExit }: { stage: RefObject<HTMLElement | null>; onExit: () => void }) {
  const [group, setGroup] = useState<"inspect" | "notes">("inspect");
  const [tool, setTool] = useState<Tool | null>("inspect");
  const [rulers, setRulers] = useSaved<boolean>("rulers", true);
  const [xray, setXray] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [scroll, setScroll] = useState({ x: 0, y: 0 });
  const [guides, setGuides] = useState<Point[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [writing, setWriting] = useState<Point | null>(null);

  const layer = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const pad = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const cross = useRef<HTMLDivElement>(null);
  const pinned = useRef<Element | null>(null);
  const drag = useRef<{ id: number; from: Point; start: Point[] } | null>(null);
  const nextId = useRef(1);

  const hide = useCallback(() => {
    for (const r of [box, card, cross]) if (r.current) r.current.style.opacity = "0";
  }, []);

  const show = useCallback((el: Element, kind: Tool) => {
    const area = layer.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect(),
      s = getComputedStyle(el);
    const left = r.left - area.left,
      top = r.top - area.top,
      b = box.current!,
      c = card.current!;
    Object.assign(b.style, {
      opacity: "1",
      transform: `translate(${left}px,${top}px)`,
      width: `${r.width}px`,
      height: `${r.height}px`,
    });
    pad.current!.style.borderWidth =
      kind === "inspect" ? `${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}` : "0";
    const title = document.createElement("b");
    title.textContent = nameOf(el);
    c.replaceChildren(
      title,
      ...describe(el, kind)
        .filter(([, value]) => value)
        .map(([label, value, swatch]) => {
          const row = document.createElement("div"),
            k = document.createElement("span"),
            v = document.createElement("span");
          k.textContent = label;
          v.textContent = value;
          if (swatch && value !== "none") {
            const chip = document.createElement("i");
            chip.style.background = value!.slice(0, 7);
            v.prepend(chip);
          }
          row.append(k, v);
          return row;
        }),
    );
    // Below the element if it fits, then above, then beside it. The toolbar keeps the bottom 64px.
    const w = c.offsetWidth,
      h = c.offsetHeight,
      floor = area.height - 64;
    const alongX = Math.min(Math.max(8, left), area.width - w - 8);
    const alongY = Math.max(8, Math.min(top, floor - h));
    const right = left + r.width + 8;
    const [x, y] =
      top + r.height + 8 + h < floor
        ? [alongX, top + r.height + 8]
        : top - h - 8 > 8
          ? [alongX, top - h - 8]
          : [right + w < area.width - 8 ? right : Math.max(8, left - w - 8), alongY];
    Object.assign(c.style, { opacity: "1", transform: `translate(${x}px,${y}px)` });
  }, []);

  /** The part of the component under the pointer, looking through this layer. */
  const under = (e: { clientX: number; clientY: number }) => {
    const area = stage.current;
    const el = document.elementsFromPoint(e.clientX, e.clientY).find((n) => area?.contains(n));
    return el && el !== area && !el.hasAttribute("data-stage-frame") ? el : null;
  };
  const at = (e: { clientX: number; clientY: number }): Point => {
    const r = layer.current!.getBoundingClientRect();
    return { x: Math.round(e.clientX - r.left + scroll.x), y: Math.round(e.clientY - r.top + scroll.y) };
  };
  /** Guides stick to the edges of whatever they are close to. */
  const snapped = (e: Pointer): Point => {
    const p = at(e),
      el = under(e);
    if (!el) return p;
    const r = el.getBoundingClientRect(),
      a = layer.current!.getBoundingClientRect();
    const near = (v: number, edges: number[]) => edges.find((edge) => Math.abs(edge - v) < 7) ?? v;
    const left = r.left - a.left + scroll.x,
      top = r.top - a.top + scroll.y;
    return { x: Math.round(near(p.x, [left, left + r.width])), y: Math.round(near(p.y, [top, top + r.height])) };
  };

  const pick = (next: Tool | null) => {
    pinned.current = null;
    hide();
    setPicked(null);
    setWriting(null);
    setTool(next);
  };
  const toggle = (next: Tool) => pick(tool === next ? null : next);
  const open = (next: "inspect" | "notes") => {
    setGroup(next);
    pick(next === "notes" ? "arrow" : "inspect");
  };
  const remove = (id: number | null) => {
    setNotes((all) => all.filter((n) => n.id !== id));
    setPicked(null);
  };

  const move = (e: Pointer) => {
    if (drag.current) {
      const { id, from, start } = drag.current,
        p = at(e);
      return setNotes((all) =>
        all.map((n) => {
          if (n.id !== id) return n;
          if (tool === "pen") return { ...n, points: [...n.points, p] };
          if (tool === "arrow") return { ...n, points: [n.points[0], p] };
          return { ...n, points: start.map((q) => ({ x: q.x + p.x - from.x, y: q.y + p.y - from.y })) };
        }),
      );
    }
    if (tool === "guides") {
      const p = snapped(e),
        c = cross.current!;
      c.style.opacity = "1";
      (c.children[0] as HTMLElement).style.transform = `translateX(${p.x - scroll.x}px)`;
      (c.children[1] as HTMLElement).style.transform = `translateY(${p.y - scroll.y}px)`;
      const tag = c.children[2] as HTMLElement;
      tag.textContent = `${p.x}, ${p.y}`;
      tag.style.transform = `translate(${p.x - scroll.x + 8}px,${p.y - scroll.y + 8}px)`;
    } else if ((tool === "inspect" || tool === "type" || tool === "color") && !pinned.current) {
      const el = under(e);
      if (el && (tool !== "type" || el.textContent?.trim())) show(el, tool);
      else hide();
    }
  };

  const down = (e: Pointer) => {
    if (e.button) return;
    if (tool === "arrow" || tool === "pen") {
      const p = at(e),
        id = nextId.current++;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { id, from: p, start: [p] };
      setNotes((all) => [...all, { id, kind: tool, points: [p, p] }]);
    } else if (tool === "text") {
      e.preventDefault();
      setWriting(at(e));
    } else if (tool === "select") setPicked(null);
    else move(e);
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || tool === "select") return;
    // A tap leaves nothing behind.
    setNotes((all) =>
      all.filter(
        (n) => n.id !== d.id || n.points.some((q) => Math.hypot(q.x - n.points[0].x, q.y - n.points[0].y) > 5),
      ),
    );
  };
  const click = (e: Pointer) => {
    if (tool === "guides") setGuides((all) => [...all, snapped(e)]);
    if (tool === "color") {
      const el = under(e),
        color = el ? fillOf(el) : "none";
      if (color !== "none")
        void navigator.clipboard?.writeText(color.slice(0, 7)).then(
          () => toast(`Copied ${color.slice(0, 7)}`),
          () => toast("Could not copy the color"),
        );
    }
    if (tool === "inspect" || tool === "type") {
      const el = pinned.current ? null : under(e);
      pinned.current = el;
      box.current!.toggleAttribute("data-pinned", !!el);
      if (el) show(el, tool);
      else move(e);
    }
  };

  // Keep the rulers, guides, notes and pinned part lined up with the preview.
  useEffect(() => {
    const area = stage.current;
    if (!area) return;
    const measure = () => setSize({ width: area.clientWidth, height: area.clientHeight });
    const onScroll = () => {
      if (!pinned.current) hide();
      setScroll({ x: area.scrollLeft, y: area.scrollTop });
    };
    onScroll();
    const watch = new ResizeObserver(measure);
    watch.observe(area);
    area.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      watch.disconnect();
      area.removeEventListener("scroll", onScroll);
    };
  }, [stage, hide]);
  useEffect(() => {
    if (pinned.current?.isConnected && (tool === "inspect" || tool === "type")) show(pinned.current, tool);
    else if (pinned.current) {
      pinned.current = null;
      hide();
    }
  }, [size, scroll, tool, show, hide]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-xray", xray);
    return () => document.documentElement.removeAttribute("data-xray");
  }, [xray]);

  const onKey = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      target.closest("input, textarea, select, [contenteditable=true], [role=dialog]")
    )
      return;
    const key = e.key.toLowerCase();
    const found = (group === "inspect" ? inspectTools : noteTools).find((t) => t.key === key);
    if (found) toggle(found.id);
    else if (key === "1") open("inspect");
    else if (key === "2") open("notes");
    else if (key === "r") setRulers(!rulers);
    else if (key === "x") setXray(!xray);
    else if ((key === "delete" || key === "backspace") && picked) remove(picked);
    else if (key === "escape") {
      if (pinned.current || picked) pick(tool);
      else onExit();
    } else return;
    e.preventDefault();
  };
  const latest = useRef(onKey);
  useEffect(() => {
    latest.current = onKey;
  });
  useEffect(() => {
    const handle = (e: KeyboardEvent) => latest.current(e);
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);

  const button = (label: string, key: string, icon: ReactNode, pressed: boolean, onClick: () => void) => (
    <IconButton
      key={label}
      label={`${label} (${key.toUpperCase()})`}
      placement="top"
      pressed={pressed}
      onClick={onClick}
      className="size-8"
    >
      {icon}
    </IconButton>
  );
  const drawing = group === "notes";
  const marks = guides.length + notes.length;

  return (
    <div ref={layer} data-inspector className="pointer-events-none absolute inset-0 z-20 overflow-hidden select-none">
      {/* Catches the pointer while a tool is on, so nothing in the preview is pressed by accident. */}
      {tool && (
        <div
          data-surface
          className={cn(
            "pointer-events-auto absolute inset-0",
            tool === "select" ? "cursor-default" : tool === "text" ? "cursor-text" : "cursor-crosshair",
            drawing ? "touch-none" : "touch-pan-y",
          )}
          onPointerMove={move}
          onPointerDown={down}
          onPointerUp={up}
          onPointerCancel={up}
          onPointerLeave={() => !pinned.current && hide()}
          onClick={(e) => click(e as unknown as Pointer)}
          onWheel={(e) => stage.current?.scrollBy({ top: e.deltaY, left: e.deltaX })}
        />
      )}
      {rulers && (
        <>
          <Ruler length={size.width} />
          <Ruler length={size.height} vertical />
        </>
      )}
      <div ref={box} className="absolute top-0 left-0 opacity-0 outline-1 outline-(--chart-1) data-pinned:outline-2">
        <div className="absolute inset-0 bg-(--chart-1)/12" />
        <div ref={pad} className="relative size-full border-solid border-(--chart-3)/35" />
      </div>
      <div ref={cross} className="absolute inset-0 text-(--chart-2) opacity-0">
        <div className="absolute inset-y-0 left-0 w-px bg-current" />
        <div className="absolute inset-x-0 top-0 h-px bg-current" />
        <div className="absolute top-0 left-0 rounded-sm bg-popover px-1.5 py-0.5 font-mono text-[11px] text-foreground shadow-popup" />
      </div>
      <svg
        aria-hidden={!notes.length}
        className="absolute inset-0 size-full text-(--chart-8)"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g transform={`translate(${-scroll.x} ${-scroll.y})`}>
          {guides.map((g, i) => (
            <path
              key={i}
              data-guide
              d={`M${g.x + 0.5} -9999V99999M-9999 ${g.y + 0.5}H99999`}
              strokeWidth="1"
              className="text-(--chart-2)"
              stroke="currentColor"
              strokeDasharray="4 4"
            />
          ))}
          {notes.map((n) => {
            const grab = {
              className: cn(
                tool === "select" && "pointer-events-auto cursor-move",
                picked === n.id && "text-(--chart-1)",
              ),
              onPointerDown: (e: Pointer) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                setPicked(n.id);
                drag.current = { id: n.id, from: at(e), start: n.points };
              },
              onPointerMove: move,
              onPointerUp: up,
            };
            if (n.kind === "text")
              return (
                <text
                  key={n.id}
                  data-note
                  {...grab}
                  x={n.points[0].x}
                  y={n.points[0].y}
                  fill="currentColor"
                  stroke="none"
                  fontSize="16"
                  fontWeight="600"
                >
                  {n.text}
                </text>
              );
            const d = n.kind === "pen" ? line(n.points) : arrow(n.points);
            return (
              <g key={n.id} data-note {...grab} stroke="currentColor">
                <path d={d} />
                <path d={d} stroke="transparent" strokeWidth="16" />
              </g>
            );
          })}
        </g>
      </svg>
      {writing && (
        <input
          autoFocus
          aria-label="Note text"
          className="pointer-events-auto absolute -mt-5 w-56 bg-transparent font-semibold text-(--chart-8) caret-(--chart-8) outline-none"
          style={{ left: writing.x - scroll.x, top: writing.y - scroll.y }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setWriting(null);
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          onBlur={(e) => {
            const text = e.currentTarget.value.trim();
            if (text) setNotes((all) => [...all, { id: nextId.current++, kind: "text", points: [writing], text }]);
            setWriting(null);
          }}
        />
      )}
      <div
        ref={card}
        data-readout
        className="absolute top-0 left-0 grid min-w-40 gap-1 rounded-md bg-popover px-3 py-2 text-xs whitespace-nowrap opacity-0 shadow-popup [&>div]:flex [&>div]:justify-between [&>div]:gap-5 [&>div>span]:flex [&>div>span]:items-center [&>div>span]:gap-1.5 [&>div>span:first-child]:text-muted-foreground [&_i]:size-3 [&_i]:rounded-xs [&_i]:shadow-[inset_0_0_0_1px_rgb(128_128_128/.45)]"
      />
      <div
        role="toolbar"
        aria-label="Inspect tools"
        className="pointer-events-auto absolute bottom-4 left-1/2 flex w-max -translate-x-1/2 max-lg:fixed animate-fade items-center gap-1 rounded-lg bg-popover p-1 shadow-popup"
      >
        {button("Inspect tools", "1", <TbRulerMeasure />, !drawing, () => open("inspect"))}
        {button("Notes", "2", <TbScribble />, drawing, () => open("notes"))}
        <span aria-hidden className="mx-0.5 h-5 w-px bg-border" />
        <div key={group} className="flex animate-fade gap-1">
          {(drawing ? noteTools : inspectTools).map((t) =>
            button(t.name, t.key, t.icon, tool === t.id, () => toggle(t.id)),
          )}
          {!drawing && button("Rulers", "r", <TbRuler2 />, rulers, () => setRulers(!rulers))}
          {!drawing && button("X-ray", "x", <TbBoxMultiple />, xray, () => setXray(!xray))}
        </div>
        {marks > 0 && (
          <IconButton
            label={picked ? "Delete note" : "Clear guides and notes"}
            placement="top"
            className="size-8"
            onClick={() => {
              if (picked) return remove(picked);
              setGuides([]);
              setNotes([]);
            }}
          >
            <TbTrash />
          </IconButton>
        )}
      </div>
    </div>
  );
}
