import { memo, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router";
import { groups, pathTo } from "@/demos/catalog";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export const SideNav = memo(function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  // Keep the current page in view when it changes from outside the list.
  useEffect(() => {
    const link = ref.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const box = link?.closest<HTMLElement>(".overflow-y-auto");
    if (!link || !box) return;
    const a = link.getBoundingClientRect(),
      b = box.getBoundingClientRect();
    if (a.top < b.top + 40 || a.bottom > b.bottom - 70) box.scrollTop += a.top - b.top - b.height / 2;
  }, [pathname]);
  return (
    <nav ref={ref} aria-label="Components" className="relative isolate grid gap-5 text-sm">
      <Glide to='[aria-current="page"]' className="rounded-md bg-card shadow-raised" />
      {groups.map((group) => (
        <div key={group.id}>
          <h2 className="flex items-center gap-2 px-3 pb-1 font-semibold">
            <group.icon aria-hidden className={cn("size-4 shrink-0", group.color)} />
            {group.name}
          </h2>
          <ul>
            {group.entries.map((entry) => (
              <li key={entry.id}>
                <NavLink
                  to={pathTo(entry.id)}
                  onClick={onNavigate}
                  onPointerEnter={() => void group.load()}
                  className={({ isActive }) =>
                    cn(
                      "block rounded-md px-3 py-1 text-[12px] transition-colors duration-150",
                      isActive ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                    )
                  }
                >
                  {entry.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
});
