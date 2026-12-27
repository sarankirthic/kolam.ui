import { type ReactNode, useState, useRef } from "react";
import { TbFolder, TbInbox, TbSearch, TbSettings, TbHome, TbMail, TbMusic, TbCamera, TbMap, TbUser, TbPencil, TbPhoto, TbMicrophone, TbCopy, TbTrash, TbShare, TbStar, TbArchive, TbDots } from "react-icons/tb";
import { toast } from "@/components/ui/kolam/toast";
import { RadialMenu } from "@/components/ui/kolam/radial-menu";
import { SpeedDial } from "@/components/ui/kolam/speed-dial";
import { BottomNav } from "@/components/ui/kolam/bottom-nav";
import { Stepper } from "@/components/ui/kolam/stepper";
import { TreeView } from "@/components/ui/kolam/tree-view";
import { TableOfContents } from "@/components/ui/kolam/table-of-contents";
import { Dock } from "@/components/ui/kolam/dock";
import { Button } from "@/components/ui/kolam/button";
import { Avatar } from "@/components/ui/kolam/avatar";
import { Breadcrumb } from "@/components/ui/kolam/breadcrumb";
import { Menubar } from "@/components/ui/kolam/menubar";
import { Pagination } from "@/components/ui/kolam/pagination";
import { Sidebar } from "@/components/ui/kolam/sidebar";
import { Switch } from "@/components/ui/kolam/switch";
import { Tabs } from "@/components/ui/kolam/tabs";
import { Fill, SelectState, lorem } from "./shared";

function StepperDemo() {
  const [step, setStep] = useState(1);
  const steps = [
    { id: "cart", label: "Cart", description: "3 items" },
    { id: "address", label: "Address", description: "Where to send it" },
    { id: "payment", label: "Payment", description: "Card or UPI" },
    { id: "review", label: "Review" },
  ];
  return (
    <div className="grid w-full gap-8">
      <Stepper label="Checkout" steps={steps} current={step} onStepChange={setStep} />
      <div className="flex justify-center gap-2">
        <Button variant="ghost" disabled={!step} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        <Button disabled={step === steps.length} onClick={() => setStep(step + 1)}>
          {step < steps.length - 1 ? "Continue" : "Place order"}
        </Button>
      </div>
    </div>
  );
}

const CHAPTERS = [
  { id: "toc-dots", label: "Set out the dots" },
  { id: "toc-line", label: "Draw the line" },
  { id: "toc-corners", label: "Turn the corners", level: 2 as const },
  { id: "toc-color", label: "Fill with color" },
];
function ContentsDemo() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="grid w-full gap-6 sm:grid-cols-[11rem_1fr]">
      <TableOfContents items={CHAPTERS} container={box} offset={12} />
      <div ref={box} tabIndex={0} role="group" aria-label="Article" className="relative h-72 overflow-y-auto rounded-lg bg-muted px-5 text-sm">
        {CHAPTERS.map((c) => (
          <section key={c.id} className="py-4">
            <h3 id={c.id} className="mb-2 font-semibold outline-none">
              {c.label}
            </h3>
            <p className="text-muted-foreground">{`${lorem} `.repeat(3)}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

function DockDemo() {
  const [open, setOpen] = useState("mail");
  return (
    <div className="grid h-40 place-items-end justify-items-center">
      <Dock
        items={[
          { id: "home", label: "Home", icon: <TbHome /> },
          { id: "mail", label: "Mail", icon: <TbMail /> },
          { id: "music", label: "Music", icon: <TbMusic /> },
          { id: "camera", label: "Camera", icon: <TbCamera /> },
          { id: "maps", label: "Maps", icon: <TbMap /> },
          { id: "settings", label: "Settings", icon: <TbSettings /> },
        ].map((item) => ({ ...item, active: item.id === open, onClick: () => setOpen(item.id) }))}
      />
    </div>
  );
}

function BottomNavDemo() {
  const [tab, setTab] = useState("home");
  const items = [
    { id: "home", label: "Home", icon: <TbHome /> },
    { id: "search", label: "Search", icon: <TbSearch /> },
    { id: "inbox", label: "Inbox", icon: <TbInbox />, badge: 4 },
    { id: "you", label: "You", icon: <TbUser /> },
  ];
  return (
    <div className="flex h-96 w-72 flex-col overflow-hidden rounded-2xl bg-background shadow-popup">
      <p key={tab} className="grid flex-1 animate-fade place-items-center text-lg font-medium">
        {items.find((i) => i.id === tab)?.label}
      </p>
      <BottomNav items={items} value={tab} onValueChange={setTab} />
    </div>
  );
}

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

  stepper: <StepperDemo />,

  "tree-view": (
    <TreeView
      label="Project files"
      className="max-w-xs"
      defaultOpen={["src", "components"]}
      defaultSelected="button"
      nodes={[
        {
          id: "src",
          label: "src",
          children: [
            {
              id: "components",
              label: "components",
              children: [
                { id: "button", label: "button.tsx" },
                { id: "dialog", label: "dialog.tsx", end: "Edited" },
              ],
            },
            { id: "pages", label: "pages", children: [{ id: "home", label: "home.tsx" }] },
            { id: "main", label: "main.tsx" },
          ],
        },
        { id: "public", label: "public", children: [] },
        { id: "readme", label: "README.md" },
      ]}
    />
  ),

  "table-of-contents": <ContentsDemo />,

  dock: <DockDemo />,

  "bottom-nav": <BottomNavDemo />,

  "speed-dial": (
    <div className="relative h-80 w-full max-w-sm rounded-xl bg-muted">
      <SpeedDial
        className="absolute end-5 bottom-5"
        actions={[
          { label: "Write a note", icon: <TbPencil />, onSelect: () => toast("New note") },
          { label: "Add a photo", icon: <TbPhoto />, onSelect: () => toast("New photo") },
          { label: "Record sound", icon: <TbMicrophone />, onSelect: () => toast("Recording") },
        ]}
      />
    </div>
  ),

  "radial-menu": (
    <RadialMenu
      label="Photo actions"
      icon={<TbDots />}
      items={[
        { label: "Favorite", icon: <TbStar />, onSelect: () => toast("Added to favorites") },
        { label: "Share", icon: <TbShare />, onSelect: () => toast("Share chosen") },
        { label: "Duplicate", icon: <TbCopy />, onSelect: () => toast("Duplicated") },
        { label: "Delete", icon: <TbTrash />, onSelect: () => toast("Deleted") },
        { label: "Archive", icon: <TbArchive />, onSelect: () => toast("Archived") },
        { label: "Edit", icon: <TbPencil />, onSelect: () => toast("Edit chosen") },
      ]}
    />
  ),
};

export default demos;
