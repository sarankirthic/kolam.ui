import type { ReactNode } from "react";
import { Tooltip } from "@/components/ui/kolam/tooltip";
import { cn } from "@/lib/utils";

/** The app's small toolbar button: 28px, with a 16px icon and its name in a tooltip. */
export function IconButton({
  label,
  pressed,
  onClick,
  className,
  placement = "bottom",
  sound,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  className?: string;
  sound?: string;
  placement?: "top" | "bottom";
  children: ReactNode;
}) {
  return (
    <Tooltip content={label} placement={placement}>
      <button
        type="button"
        data-sound={sound}
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-sm text-base text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground",
          pressed && "bg-accent text-foreground",
          className,
        )}
      >
        {children}
      </button>
    </Tooltip>
  );
}
