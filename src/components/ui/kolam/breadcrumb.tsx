"use client";
import { TbChevronRight, TbDots } from "react-icons/tb";
import { DropdownMenu } from "@/components/ui/kolam/dropdown-menu";

/** Long trails fold their middle into a menu. */
export function Breadcrumb({
  items,
  maxVisible = 4,
  className,
}: {
  items: { label: string; href?: string }[];
  maxVisible?: number;
  className?: string;
}) {
  const hidden = items.length > maxVisible ? items.slice(1, items.length - (maxVisible - 2)) : [];
  const shown = hidden.length ? [items[0], null, ...items.slice(items.length - (maxVisible - 2))] : items;
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="stagger flex flex-wrap items-center gap-1.5 text-sm">
        {shown.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <TbChevronRight aria-hidden size={14} className="text-muted-foreground rtl:rotate-180" />}
            {!it ? (
              <DropdownMenu
                trigger={
                  <button
                    type="button"
                    aria-label={`Show ${hidden.length} hidden levels`}
                    className="rounded p-0.5 text-muted-foreground hover:bg-muted"
                  >
                    <TbDots />
                  </button>
                }
                items={hidden.map((h) => ({
                  label: h.label,
                  onSelect: () => {
                    if (h.href) window.location.href = h.href;
                  },
                }))}
              />
            ) : i === shown.length - 1 ? (
              <span aria-current="page" className="font-medium">
                {it.label}
              </span>
            ) : (
              <a
                href={it.href}
                className="text-muted-foreground bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat transition-[background-size,color] duration-200 hover:bg-[length:100%_1px] hover:text-foreground"
              >
                {it.label}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
