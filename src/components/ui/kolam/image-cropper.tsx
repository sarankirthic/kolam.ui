"use client";
import { type Ref, useImperativeHandle, useRef, useState } from "react";
import { TbZoomIn, TbZoomOut } from "react-icons/tb";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

export type ImageCropperHandle = {
  /** The picture inside the frame, as a file. Null until the picture has loaded, or if its site blocks reading it. */
  crop: (width?: number, type?: "image/png" | "image/jpeg" | "image/webp") => Promise<Blob | null>;
};

/** Move and zoom a picture inside a fixed frame. Drag, scroll, or use the arrow, plus and minus keys. */
export function ImageCropper({
  ref,
  src,
  alt = "Picture to crop",
  aspect = 1,
  round,
  maxZoom = 4,
  className,
}: {
  ref?: Ref<ImageCropperHandle>;
  src: string;
  alt?: string;
  /** Width divided by height. */
  aspect?: number;
  /** Shows a circle, for profile photos. The saved file is still a rectangle. */
  round?: boolean;
  maxZoom?: number;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  // x and y are the middle of the frame as a share of the picture, so resizing the page keeps the crop.
  const [view, setView] = useState({ x: 0.5, y: 0.5, zoom: 1 });
  const ratio = natural ? natural.w / natural.h : aspect;
  // The picture's size when it only just covers the frame, where 1 is the frame's own width and height.
  const cover = ratio > aspect ? { w: ratio / aspect, h: 1 } : { w: 1, h: aspect / ratio };
  const move = (next: Partial<typeof view>) =>
    setView((old) => {
      const v = { ...old, ...next };
      const zoom = clamp(v.zoom, 1, maxZoom);
      const halfX = 0.5 / (cover.w * zoom),
        halfY = 0.5 / (cover.h * zoom);
      return { zoom, x: clamp(v.x, halfX, 1 - halfX), y: clamp(v.y, halfY, 1 - halfY) };
    });
  const by = (dx: number, dy: number) => {
    const box = frame.current!.getBoundingClientRect();
    move({ x: view.x - dx / (box.width * cover.w * view.zoom), y: view.y - dy / (box.height * cover.h * view.zoom) });
  };
  useImperativeHandle(ref, () => ({
    async crop(width = 512, type = "image/jpeg") {
      if (!natural || !image.current) return null;
      const c = document.createElement("canvas");
      c.width = width;
      c.height = Math.round(width / aspect);
      const w = natural.w / (cover.w * view.zoom),
        h = natural.h / (cover.h * view.zoom);
      c.getContext("2d")!.drawImage(image.current, view.x * natural.w - w / 2, view.y * natural.h - h / 2, w, h, 0, 0, c.width, c.height);
      try {
        return await new Promise<Blob | null>((ok) => c.toBlob(ok, type, 0.92));
      } catch {
        return null;
      }
    },
  }));
  return (
    <div className={cn("grid w-full max-w-sm gap-4", className)}>
      <div
        ref={frame}
        role="group"
        tabIndex={0}
        aria-label={`${alt}. Use the arrow keys to move it, and plus or minus to zoom.`}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && by(e.movementX, e.movementY)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 40 : 10;
          const run = {
            ArrowLeft: () => by(step, 0),
            ArrowRight: () => by(-step, 0),
            ArrowUp: () => by(0, step),
            ArrowDown: () => by(0, -step),
            "+": () => move({ zoom: view.zoom * 1.1 }),
            "=": () => move({ zoom: view.zoom * 1.1 }),
            "-": () => move({ zoom: view.zoom / 1.1 }),
          }[e.key];
          if (!run) return;
          e.preventDefault();
          run();
        }}
        className="relative cursor-grab touch-none overflow-hidden rounded-lg bg-muted select-none active:cursor-grabbing"
        style={{ aspectRatio: aspect }}
      >
        <img
          ref={image}
          src={src}
          alt=""
          draggable={false}
          crossOrigin="anonymous"
          onLoad={(e) => {
            setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight });
            setView({ x: 0.5, y: 0.5, zoom: 1 });
          }}
          className="absolute max-w-none"
          style={{
            width: `${cover.w * view.zoom * 100}%`,
            height: `${cover.h * view.zoom * 100}%`,
            left: `${(0.5 - view.x * cover.w * view.zoom) * 100}%`,
            top: `${(0.5 - view.y * cover.h * view.zoom) * 100}%`,
          }}
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0",
            round ? "rounded-full shadow-[0_0_0_999px_rgb(0_0_0/.5)]" : "bg-[linear-gradient(rgb(255_255_255/.35)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/.35)_1px,transparent_1px)] bg-size-[33.34%_33.34%]",
          )}
        />
      </div>
      <label className="flex items-center gap-3 text-muted-foreground">
        <TbZoomOut aria-hidden />
        <span className="sr-only">Zoom</span>
        <input type="range" min={1} max={maxZoom} step={0.01} value={view.zoom} onChange={(e) => move({ zoom: +e.target.value })} className="h-5 flex-1 accent-primary" />
        <TbZoomIn aria-hidden />
      </label>
    </div>
  );
}
