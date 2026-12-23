import { memo, startTransition, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { pathTo } from "@/demos/catalog";
import { DemoView } from "@/demos/DemoView";
import { previews } from "@/demos/previews";
import { clamp } from "@/lib/kolam/utils";

/** Lays the content out at its natural width, then shrinks it to fit. Tall content starts at the top and fades out. */
function Fit({ id, group }: { id: string; group: string }) {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const { width = 440, el } = previews[id] ?? {};
  useLayoutEffect(() => {
    const fit = () => {
      const b = box.current,
        c = content.current;
      if (!b || !c || !c.offsetHeight) return;
      const room = b.clientHeight - 36;
      const scale = clamp(
        Math.min((b.clientWidth - 40) / width, room / c.offsetHeight),
        Math.min(0.5, (b.clientWidth - 40) / width),
        1,
      );
      const height = c.offsetHeight * scale;
      const y = height > room + 1 ? 20 : (b.clientHeight - height) / 2;
      c.style.transform = `translate(${(b.clientWidth - width * scale) / 2}px, ${y}px) scale(${scale})`;
      c.style.visibility = "visible";
    };
    const watch = new ResizeObserver(fit);
    watch.observe(box.current!);
    watch.observe(content.current!);
    fit();
    return () => watch.disconnect();
  }, [width]);
  return (
    <div ref={box} className="absolute inset-0">
      <div
        ref={content}
        className="absolute top-0 left-0 flex origin-top-left justify-center"
        style={{ width, visibility: "hidden" }}
      >
        <Suspense>{el ?? <DemoView id={id} group={group} />}</Suspense>
      </div>
    </div>
  );
}

/* Previews are built one at a time while the browser is idle, so scrolling never waits for them. */
const waiting = new Map<string, () => void>();
let running = false;
const whenIdle = (run: () => void) =>
  "requestIdleCallback" in window ? window.requestIdleCallback(run, { timeout: 400 }) : setTimeout(run, 30);
function work() {
  const next = waiting.entries().next().value;
  if (!next) {
    running = false;
    return;
  }
  waiting.delete(next[0]);
  startTransition(next[1]);
  whenIdle(work);
}
function enqueue(id: string, build: () => void) {
  waiting.set(id, build);
  if (running) return;
  running = true;
  whenIdle(work);
}

/** The preview is a live component, but it exists only while the card is near the screen.
 * It stays still until the card is pointed at, then plays its entrance (see .preview in index.css). */
export const PreviewCard = memo(function PreviewCard({
  id,
  name,
  note,
  group,
}: {
  id: string;
  name: string;
  note: string;
  group: string;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const show = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) enqueue(id, () => setNear(true));
        else waiting.delete(id);
      },
      { rootMargin: "700px" },
    );
    const hide = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) startTransition(() => setNear(false));
      },
      { rootMargin: "1800px" },
    );
    show.observe(ref.current!);
    hide.observe(ref.current!);
    return () => {
      waiting.delete(id);
      show.disconnect();
      hide.disconnect();
    };
  }, [id]);
  return (
    <li
      ref={ref}
      className="group preview-card relative overflow-hidden rounded-xl bg-(--tile) shadow-[0_0_0_1px_var(--edge),inset_0_1px_0_var(--lit)] hover:[--tile:var(--card)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
    >
      <div inert aria-hidden className="preview pointer-events-none relative h-48 overflow-hidden">
        {near && (
          <div className="absolute inset-0">
            <Fit id={id} group={group} />
          </div>
        )}
      </div>
      <div className="px-5 pt-1 pb-4.5">
        <h3 className="font-medium">
          <Link to={pathTo(id)} className="outline-none after:absolute after:inset-0">
            {name}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-muted-foreground">{note}</p>
      </div>
    </li>
  );
});
