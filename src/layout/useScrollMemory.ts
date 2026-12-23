import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

const positions = new Map<string, number>();

/** New pages open at the top. Back and Forward return to where you were. */
export function useScrollMemory() {
  const { key, pathname } = useLocation();
  const type = useNavigationType();
  useLayoutEffect(() => {
    window.scrollTo(0, type === "POP" ? (positions.get(key) ?? window.scrollY) : 0);
    // Only a new page should move the scroll, not a change to the address's query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  useEffect(() => {
    const save = () => positions.set(key, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [key]);
}
