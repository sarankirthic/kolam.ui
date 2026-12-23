import { useMemo } from "react";
import { TbSearch } from "react-icons/tb";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/kolam/button";
import { CommandMenu } from "@/components/ui/kolam/command-menu";
import { Kbd } from "@/components/ui/kolam/kbd";
import { entries, pathTo } from "@/demos/catalog";

const triggers = {
  sidebar: (
    <Button
      variant="secondary"
      aria-label="Find a component"
      className="w-full justify-start bg-field px-3 text-muted-foreground"
    >
      <TbSearch />
      Search
      <Kbd keys={["mod", "K"]} className="ms-auto" />
    </Button>
  ),
  icon: (
    <Button variant="secondary" aria-label="Find a component" className="bg-field text-muted-foreground">
      <TbSearch />
    </Button>
  ),
  hero: (
    <Button variant="outline" size="lg">
      <TbSearch />
      Find a component
    </Button>
  ),
};

/** Only the sidebar copy listens for Ctrl K, so the shortcut opens one menu. */
export function SearchMenu({ variant = "sidebar" }: { variant?: keyof typeof triggers }) {
  const navigate = useNavigate();
  const commands = useMemo(
    () =>
      entries.map((e) => ({
        id: e.id,
        label: e.name,
        group: e.group.name,
        keywords: e.note,
        onRun: () => navigate(pathTo(e.id)),
      })),
    [navigate],
  );
  return (
    <CommandMenu
      placeholder="Find a component"
      commands={commands}
      hotkey={variant === "sidebar" ? "k" : null}
      trigger={triggers[variant]}
    />
  );
}
