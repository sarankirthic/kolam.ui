"use client";
import { useState } from "react";
import { type GalleryImage, Lightbox } from "@/components/ui/kolam/lightbox";
import { cn } from "@/lib/utils";

export function ImageGallery({
  images,
  columns = 3,
  className,
}: {
  images: (GalleryImage & { tall?: boolean; wide?: boolean })[];
  columns?: number;
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul
        className={cn("stagger grid w-full auto-rows-[7.5rem] grid-flow-dense gap-2", className)}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {images.map((im, i) => (
          <li key={im.src} className={cn(im.tall && "row-span-2", im.wide && "col-span-2")}>
            <button
              type="button"
              aria-label={`Open ${im.alt}`}
              onClick={() => setOpen(i)}
              className="group size-full overflow-hidden rounded-lg transition-[scale] duration-220 ease-spring active:scale-97"
            >
              <img
                src={im.src}
                alt={im.alt}
                loading="lazy"
                className="size-full object-cover transition-[scale] duration-260 ease-glide group-hover:scale-103"
              />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox images={images} index={open} onIndexChange={setOpen} />
    </>
  );
}
