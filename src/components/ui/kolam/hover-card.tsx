"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./hover-card.css";

/** A linked card that lifts on hover, with an arrow that steps forward. */
export function HoverCard({
  title,
  logo = "Logo",
  linkLabel = "Learn more",
  className,
  ...props
}: Omit<ComponentProps<"a">, "title"> & {
  title: string;
  /** Text, or an <img>, <svg> or icon. */
  logo?: ReactNode;
  linkLabel?: string;
}) {
  return (
    <a {...props} className={cn("hc-card", className)}>
      <span className="hc-media">{typeof logo === "string" ? <span className="hc-wordmark">{logo}</span> : logo}</span>
      <span className="hc-body">
        <span className="hc-title">{title}</span>
        <span className="hc-link">
          {linkLabel}
          <svg
            className="hc-arrow"
            viewBox="0 0 10 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            aria-hidden="true"
          >
            <path d="M0.5 5h8.5M5.5 1.5 9 5 5.5 8.5" />
          </svg>
        </span>
      </span>
    </a>
  );
}
