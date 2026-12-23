"use client";
import { type CSSProperties, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/kolam/button";
import { MorphingIcon } from "@/components/ui/kolam/morphing-icons";
import { cn } from "@/lib/utils";

/** A moving strip with a pause control. It stays still when the system asks for less motion. */
export function LogoCarousel({
  logos,
  seconds = 30,
  label = "Logos",
  className,
}: {
  logos: { name: string; logo: ReactNode }[];
  seconds?: number;
  label?: string;
  className?: string;
}) {
  const [paused, setPaused] = useState(false);
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-12 pe-12">
      {logos.map((l) => (
        <li
          key={l.name}
          className="flex items-center gap-2.5 whitespace-nowrap text-muted-foreground transition-[color,scale] duration-200 ease-spring hover:scale-103 hover:text-foreground"
        >
          {l.logo}
          <span className="text-base font-semibold">{l.name}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div role="region" aria-label={label} className={cn("flex w-full items-center gap-3", className)}>
      <div className="min-w-0 flex-1 overflow-hidden mask-x-from-85%">
        <div
          className="flex w-max animate-marquee"
          style={
            { "--marquee-duration": `${seconds}s`, animationPlayState: paused ? "paused" : "running" } as CSSProperties
          }
        >
          {row(false)}
          {row(true)}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={paused ? "Play logo strip" : "Pause logo strip"}
        onClick={() => setPaused(!paused)}
      >
        <MorphingIcon name={paused ? "play" : "pause"} size={18} />
      </Button>
    </div>
  );
}
