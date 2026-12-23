import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { TbLayoutSidebarLeftCollapse, TbLayoutSidebarLeftExpand } from "react-icons/tb";
import { IconButton } from "@/components/icon-button";

/** State that survives a reload. */
export function useSaved<T extends string | number | boolean>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "null") ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage is blocked */
    }
  }, [key, value]);
  return [value, setValue] as const;
}

const SidebarContext = createContext<{ open: boolean; setOpen: (open: boolean) => void }>({
  open: true,
  setOpen: () => {},
});
export const useSidebar = () => useContext(SidebarContext);

/** Ctrl B, or Cmd B on a Mac, closes and reopens the sidebar. */
export function SidebarProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useSaved<boolean>("sidebar", true);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "b" || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return;
      e.preventDefault();
      setOpen((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);
  return <SidebarContext.Provider value={{ open, setOpen }}>{children}</SidebarContext.Provider>;
}

export function SidebarToggle({ className }: { className?: string }) {
  const { open, setOpen } = useSidebar();
  return (
    <IconButton label={open ? "Close sidebar" : "Open sidebar"} className={className} onClick={() => setOpen(!open)}>
      {open ? <TbLayoutSidebarLeftCollapse /> : <TbLayoutSidebarLeftExpand />}
    </IconButton>
  );
}
