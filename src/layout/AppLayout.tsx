import { type MouseEvent, useEffect, useState } from "react";
import { TbMenu2 } from "react-icons/tb";
import { Outlet, useLocation, useNavigate } from "react-router";
import { Button } from "@/components/ui/kolam/button";
import { Sheet } from "@/components/ui/kolam/sheet";
import { Toaster } from "@/components/ui/kolam/toast";
import { groups } from "@/demos/catalog";
import { cn } from "@/lib/utils";
import { ErrorBoundary } from "./ErrorBoundary";
import { Logo } from "./Logo";
import { SearchMenu } from "./SearchMenu";
import { SidebarToggle, useSidebar } from "./sidebar";
import { SoundMenu } from "./sound-setting";
import { SideNav } from "./SideNav";
import { ThemeToggle } from "./theme";
import { useScrollMemory } from "./useScrollMemory";

export function AppLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { open } = useSidebar();
  const [menuOpen, setMenuOpen] = useState(false);

  useScrollMemory();

  // Fetch the other demo files once the first page has settled, so later pages open at once.
  useEffect(() => {
    const timer = window.setTimeout(() => groups.forEach((group) => void group.load().catch(() => {})), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  // Library components use plain links. Send the internal ones through the router instead of reloading.
  const followLink = (e: MouseEvent) => {
    const link = (e.target as Element).closest?.("a");
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = link.getAttribute("href");
    if (!href?.startsWith("/") || link.target || link.hasAttribute("download")) return;
    e.preventDefault();
    navigate(href);
  };

  return (
    <div onClick={followLink} className="lg:flex">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-1 bg-background px-3 lg:hidden">
        <Button variant="ghost" size="icon" aria-label="Browse components" onClick={() => setMenuOpen(true)}>
          <TbMenu2 />
        </Button>
        <Logo className="me-auto" />
        <SearchMenu variant="icon" />
        <SoundMenu />
        <ThemeToggle />
      </header>
      <Sheet side="left" title="Components" open={menuOpen} onOpenChange={setMenuOpen}>
        <SideNav onNavigate={() => setMenuOpen(false)} />
      </Sheet>
      <aside
        inert={!open}
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 overflow-hidden border-border transition-[width] duration-260 ease-glide lg:block",
          open ? "w-56 border-e" : "w-0",
        )}
      >
        <div className={cn("flex h-full w-56 flex-col gap-3 transition-opacity duration-200", !open && "opacity-0")}>
          <div className="grid gap-3 px-3 pt-2.5">
            <div className="flex items-center gap-0.5">
              <Logo className="me-auto px-1.5" />
              <SoundMenu />
              <ThemeToggle />
              <SidebarToggle />
            </div>
            <SearchMenu />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto mask-t-from-98% mask-b-from-92% px-3 pt-1 pb-10 [scrollbar-width:none]">
            <SideNav />
          </div>
        </div>
      </aside>
      {!open && <SidebarToggle className="fixed start-3 top-2.5 z-20 hidden animate-fade lg:grid" />}
      <div className="min-w-0 flex-1">
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </div>
      <Toaster />
    </div>
  );
}
