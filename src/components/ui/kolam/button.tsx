"use client";
import { type ComponentProps } from "react";
import { Spinner } from "@/components/ui/kolam/spinner";
import { cn } from "@/lib/utils";

const buttonVariants = {
  primary:
    "bg-primary hover:bg-primary/90 text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/.2),0_1px_2px_rgb(0_0_0/.2)]",
  secondary: "bg-secondary text-secondary-foreground hover:bg-accent",
  outline: "bg-card text-foreground shadow-raised hover:bg-muted",
  ghost: "text-foreground hover:bg-muted",
  destructive: "bg-destructive hover:bg-destructive/90 text-destructive-foreground",
  link: "h-auto! px-0! text-primary underline underline-offset-4 decoration-primary/40 hover:decoration-primary",
};
const buttonSizes = {
  sm: "h-8 gap-1.5 px-3 text-[13px]",
  md: "h-9.5 gap-2 px-4 text-sm",
  lg: "h-11 gap-2 px-5 text-base",
  icon: "size-9 text-sm",
  "icon-sm": "size-8 text-sm",
};
export type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
  loading?: boolean;
};
export function Button({
  variant = "primary",
  size = "md",
  loading,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      data-sound={variant === "destructive" ? "destructive" : undefined}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap transition-[background-color,color,scale,opacity] duration-200 ease-spring active:scale-[.96] active:duration-100 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    >
      {loading && (
        <span className="inline-flex animate-pop">
          <Spinner size={15} />
        </span>
      )}
      {children}
    </button>
  );
}
