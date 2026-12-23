"use client";
import { createContext, type ReactNode, useContext, useLayoutEffect, useRef } from "react";
import { play } from "@/lib/kolam/motion";

const DirContext = createContext<"ltr" | "rtl">("ltr");
export const useDirection = () => useContext(DirContext);
/** Sets text direction for everything inside, including keyboard behaviour in menus. */
export function Direction({
  dir,
  className,
  children,
}: {
  dir: "ltr" | "rtl";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const was = useRef(dir);
  useLayoutEffect(() => {
    if (was.current === dir) return;
    was.current = dir;
    const from = dir === "rtl" ? -8 : 8;
    ref.current!.querySelectorAll("p, h3, button, span > span").forEach((el, i) =>
      play(
        el,
        [
          { translate: `${from}px 0`, opacity: 0 },
          { translate: "0 0", opacity: 1 },
        ],
        { delay: i * 12, fill: "backwards" },
      ),
    );
  }, [dir]);
  return (
    <DirContext.Provider value={dir}>
      <div ref={ref} dir={dir} className={className}>
        {children}
      </div>
    </DirContext.Provider>
  );
}
