"use client";
import { type ReactNode, useState } from "react";
import { TbChevronDown } from "react-icons/tb";
import { Button, type ButtonProps } from "@/components/ui/kolam/button";
import { DropdownMenu } from "@/components/ui/kolam/dropdown-menu";
import { cn } from "@/lib/utils";

/** A button with a menu of other ways to do the same thing. The one you pick becomes the button. */
export function SplitButton({
  actions,
  defaultAction,
  variant = "primary",
  size = "md",
  loading,
  disabled,
  menuLabel = "More options",
  className,
}: {
  actions: { id: string; label: string; icon?: ReactNode; onSelect: () => void }[];
  /** Id of the action the button starts with. The first one if left out. */
  defaultAction?: string;
  variant?: "primary" | "secondary" | "outline";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  menuLabel?: string;
  className?: string;
}) {
  const [id, setId] = useState(defaultAction ?? actions[0]?.id);
  const current = actions.find((a) => a.id === id) ?? actions[0];
  if (!current) return null;
  const shared: Pick<ButtonProps, "variant" | "size" | "disabled"> = { variant, size, disabled: disabled || loading };
  return (
    <span className={cn("inline-flex", variant !== "outline" && "gap-px", className)}>
      <Button {...shared} loading={loading} className="rounded-e-none" onClick={current.onSelect}>
        {!loading && current.icon}
        {current.label}
      </Button>
      <DropdownMenu
        placement="bottom-end"
        trigger={
          <Button {...shared} aria-label={menuLabel} className="rounded-s-none px-2">
            <TbChevronDown />
          </Button>
        }
        items={actions.map((a) => ({ label: a.label, icon: a.icon, checked: a.id === current.id, onSelect: () => setId(a.id) }))}
      />
    </span>
  );
}
