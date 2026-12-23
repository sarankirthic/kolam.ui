"use client";
import { useEffect, useRef, useState } from "react";
import { TbChevronLeft, TbChevronRight, TbX, TbZoomIn, TbZoomOut } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Modal } from "@/components/ui/kolam/dialog";
import { Roll, Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type GalleryImage = { src: string; alt: string; caption?: string };
export function Lightbox({
  images,
  index,
  onIndexChange,
}: {
  images: GalleryImage[];
  index: number | null;
  onIndexChange: (i: number | null) => void;
}) {
  const [last, setLast] = useState(0);
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    if (index !== null) setLast(index);
    setZoom(false);
  }, [index]);
  const i = index ?? last,
    img = images[i];
  const [way, setWay] = useState("animate-fade");
  const go = (d: number) => {
    setWay(d > 0 ? "animate-next" : "animate-prev");
    onIndexChange((i + d + images.length) % images.length);
  };
  const swipe = useRef<number | null>(null);
  if (!img) return null;
  return (
    <Modal
      open={index !== null}
      onOpenChange={(v) => {
        if (!v) onIndexChange(null);
      }}
      label={img.caption ?? img.alt}
      className="max-w-4xl"
    >
      <div
        className="contents"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
      >
        <div className="flex items-center justify-between gap-3 py-2 ps-4 pe-2 text-sm">
          <span className="truncate">
            <b className="font-medium">{img.caption ?? img.alt}</b>{" "}
            <span className="text-muted-foreground">
              <Roll>{i + 1}</Roll> of {images.length}
            </span>
          </span>
          <span className="flex gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={zoom ? "Zoom out" : "Zoom in"}
              onClick={() => setZoom(!zoom)}
            >
              <Swap id={zoom}>{zoom ? <TbZoomOut /> : <TbZoomIn />}</Swap>
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Close" onClick={() => onIndexChange(null)}>
              <TbX />
            </Button>
          </span>
        </div>
        <div
          className={cn(
            "relative grid max-h-[72dvh] min-h-0 flex-1 place-items-center bg-muted",
            zoom ? "overflow-auto" : "overflow-hidden",
          )}
          onPointerDown={(e) => {
            swipe.current = e.clientX;
          }}
          onPointerUp={(e) => {
            const d = e.clientX - (swipe.current ?? e.clientX);
            if (!zoom && Math.abs(d) > 60) go(d < 0 ? 1 : -1);
          }}
        >
          <img
            key={img.src}
            src={img.src}
            alt={img.alt}
            draggable={false}
            className={cn(
              "transition-[width] duration-240 ease-glide select-none",
              way,
              zoom ? "w-[180%] max-w-none" : "max-h-[72dvh] w-full object-contain",
            )}
          />
        </div>
        <div className="flex items-center justify-center gap-2 p-2">
          <Button variant="outline" size="icon-sm" aria-label="Previous image" onClick={() => go(-1)}>
            <TbChevronLeft />
          </Button>
          <Button variant="outline" size="icon-sm" aria-label="Next image" onClick={() => go(1)}>
            <TbChevronRight />
          </Button>
        </div>
      </div>
    </Modal>
  );
}
