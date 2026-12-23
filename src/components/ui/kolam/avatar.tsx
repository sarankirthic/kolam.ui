"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Falls back to initials when the image is missing or fails to load. */
export function Avatar({
  name,
  src,
  size = 36,
  status,
  className,
}: {
  name: string;
  src?: string;
  size?: number;
  status?: "online" | "away" | "offline";
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
  return (
    <span
      role="img"
      aria-label={status ? `${name}, ${status}` : name}
      className={cn("relative isolate inline-block shrink-0", className)}
      style={{ width: size, height: size }}
    >
      {src && !failed ? (
        <img
          src={src}
          alt=""
          onError={() => setFailed(true)}
          className="size-full animate-fade rounded-full object-cover"
        />
      ) : (
        <span
          aria-hidden
          className={cn(
            "grid size-full place-items-center rounded-full font-semibold",
            [
              "bg-secondary text-secondary-foreground",
              "bg-highlight text-[#2b2000]",
              "bg-primary text-primary-foreground",
              "bg-accent text-accent-foreground",
            ][hue],
          )}
          style={{ fontSize: size * 0.36 }}
        >
          {name
            .split(/\s+/)
            .map((w) => w[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()}
        </span>
      )}
      {status && (
        <span
          aria-hidden
          className={cn(
            "absolute end-0 bottom-0 size-[28%] rounded-full border-2 border-card transition-colors duration-200",
            status === "online" ? "bg-success" : status === "away" ? "bg-highlight" : "bg-input",
          )}
        />
      )}
      {status === "online" && (
        <span
          aria-hidden
          className="absolute end-0 bottom-0 -z-1 size-[28%] animate-ping-soft rounded-full bg-success"
        />
      )}
    </span>
  );
}
export function AvatarGroup({
  people,
  max = 4,
  size = 32,
}: {
  people: { name: string; src?: string }[];
  max?: number;
  size?: number;
}) {
  const extra = people.length - max;
  return (
    <span className="group stagger inline-flex items-center">
      {people.slice(0, max).map((p, i) => (
        <Avatar
          key={p.name}
          {...p}
          size={size}
          className={cn(
            "rounded-full ring-2 ring-card transition-[margin,translate] duration-240 ease-spring ",
            i > 0 && "-ms-2 group-hover:ms-0.5",
          )}
        />
      ))}
      {extra > 0 && <span className="ps-2 text-[13px] text-muted-foreground">and {extra} more</span>}
    </span>
  );
}
