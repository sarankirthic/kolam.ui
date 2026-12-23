import { type ReactNode } from "react";
import { TbFolder, TbInbox, TbSearch, TbSettings } from "react-icons/tb";
import { Avatar } from "@/components/ui/kolam/avatar";
import { Breadcrumb } from "@/components/ui/kolam/breadcrumb";
import { Menubar } from "@/components/ui/kolam/menubar";
import { Pagination } from "@/components/ui/kolam/pagination";
import { Sidebar } from "@/components/ui/kolam/sidebar";
import { Switch } from "@/components/ui/kolam/switch";
import { Tabs } from "@/components/ui/kolam/tabs";
import { Fill, SelectState, lorem } from "./shared";

const demos: Record<string, ReactNode> = {
  tabs: (
    <Tabs
      label="Project"
      tabs={[
        { value: "o", label: "Overview", content: <p>{lorem}</p> },
        { value: "a", label: "Activity", content: <p>Priya joined yesterday.</p> },
        { value: "s", label: "Settings", content: <Switch label="Public project" /> },
      ]}
    />
  ),

  breadcrumb: (
    <Breadcrumb
      items={[
        { label: "Home", href: "/" },
        { label: "Clients" },
        { label: "South" },
        { label: "Neem Labs", href: "/components/breadcrumb" },
        { label: "Invoices" },
      ]}
    />
  ),

  pagination: <Pagination pages={12} defaultPage={5} />,

  sidebar: (
    <SelectState init="inbox">
      {(v, set) => (
        <div className="flex h-96 w-full overflow-hidden rounded-lg border border-border">
          <Sidebar
            active={v}
            onNavigate={set}
            header={() => <span className="font-semibold">Gridwork</span>}
            footer={(c) => (
              <div className="flex items-center gap-2.5 px-1 text-sm">
                <Avatar name="Dev Pillai" size={28} />
                {!c && "Dev Pillai"}
              </div>
            )}
            sections={[
              {
                items: [
                  { id: "inbox", label: "Inbox", icon: <TbInbox />, badge: 4 },
                  { id: "search", label: "Search", icon: <TbSearch /> },
                ],
              },
              {
                title: "Work",
                items: [
                  {
                    id: "projects",
                    label: "Projects",
                    icon: <TbFolder />,
                    items: [
                      { id: "site", label: "Website" },
                      { id: "app", label: "Phone app" },
                    ],
                  },
                  { id: "settings", label: "Settings", icon: <TbSettings /> },
                ],
              },
            ]}
          />
          <Fill className="flex-1 rounded-none">Showing {v}</Fill>
        </div>
      )}
    </SelectState>
  ),

  menubar: (
    <Menubar
      menus={[
        {
          label: "File",
          items: [
            { label: "New", shortcut: "Ctrl N" },
            { label: "Open recent", items: [{ label: "floor-plan.pdf" }, { label: "notes.md" }] },
            { type: "separator" },
            { label: "Print", shortcut: "Ctrl P" },
          ],
        },
        {
          label: "Edit",
          items: [
            { label: "Undo", shortcut: "Ctrl Z" },
            { label: "Redo", disabled: true },
          ],
        },
        {
          label: "View",
          items: [
            { label: "Show grid", checked: true },
            { label: "Show rulers", checked: false },
          ],
        },
      ]}
    />
  ),
};

export default demos;
