"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

const pillVariants = {
  accent:
    "border-[#fd5c4c] text-[#fd5c4c] hover:border-transparent hover:bg-[#fd5c4c] hover:text-white focus-visible:outline-[#fd5c4c]",
  solid: "border-white bg-white text-black",
  fade: "border-white/55 text-white hover:bg-white hover:text-black",
};
const pillSizes = {
  sm: "px-[21.9px] py-[6.7px] text-xs/6 tracking-[.1em] min-[993px]:px-[25.5px] min-[993px]:py-[9.7px]",
  md: "px-[35.5px] py-[13.5px] text-sm/7 tracking-[.05em] min-[993px]:px-[36.9px] min-[993px]:py-[15.6px]",
};
export type PillButtonProps = ComponentProps<"a"> &
  Pick<ComponentProps<"button">, "disabled" | "type"> & {
    /** `solid` and `fade` are white, for dark or colorful backgrounds. */
    variant?: keyof typeof pillVariants;
    size?: keyof typeof pillSizes;
    /** Adds a long arrow after the label. */
    arrow?: boolean;
  };

/** An uppercase pill that fills with color and lifts by a pixel on hover. A link when it has an `href`, otherwise a button. */
export function PillButton({
  variant = "accent",
  size = "md",
  arrow,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: PillButtonProps) {
  const shared = {
    className: cn(
      "inline-flex items-center justify-center rounded-full border font-[family-name:'Glacial_Indifference','DM_Sans',system-ui,sans-serif] font-bold uppercase no-underline transition-all duration-300 ease-[ease] min-[993px]:whitespace-nowrap",
      "shadow-[0_0_0_rgb(0_0_0/.05),0_0_0_rgb(0_0_0/.05),0_0_0_rgb(0_0_0/.05),0_0_0_rgb(0_0_0/.05),0_0_0_rgb(0_0_0/.05)]",
      "hover:-translate-y-px hover:shadow-[0_1px_1px_rgb(0_0_0/.05),0_2px_2px_rgb(0_0_0/.05),0_4px_4px_rgb(0_0_0/.05),0_8px_8px_rgb(0_0_0/.05),0_16px_16px_rgb(0_0_0/.05)]",
      "outline-white focus-visible:outline-2 focus-visible:outline-offset-3 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
      pillVariants[variant],
      pillSizes[size],
      className,
    ),
    children: (
      <span>
        {children}
        {arrow && (
          <>
            {" "}
            <svg
              viewBox="0 0 1792 1792"
              fill="currentColor"
              className="mr-[.05em] inline size-[1em] align-[-.143em]"
              aria-hidden
            >
              <path d="M1728 893q0 14-10 24l-384 354q-16 14-35 6-19-9-19-29v-224H32q-14 0-23-9t-9-23V800q0-14 9-23t23-9h1248V544q0-21 19-29t35 5l384 350q10 10 10 23z" />
            </svg>
          </>
        )}
      </span>
    ),
  };
  if (props.href !== undefined) return <a {...props} {...shared} />;
  return <button {...(props as ComponentProps<"button">)} type={type as "button"} disabled={disabled} {...shared} />;
}
