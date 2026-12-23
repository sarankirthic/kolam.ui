import { type ReactNode } from "react";
import { TbChevronDown, TbCopy, TbFolder, TbPlaylist, TbPencil, TbSearch, TbSettings, TbTrash } from "react-icons/tb";
import { Avatar } from "@/components/ui/kolam/avatar";
import { Button } from "@/components/ui/kolam/button";
import { Checkbox } from "@/components/ui/kolam/checkbox";
import { ContextMenu } from "@/components/ui/kolam/context-menu";
import { Dialog } from "@/components/ui/kolam/dialog";
import { Drawer } from "@/components/ui/kolam/drawer";
import { DropdownMenu, type MenuItem } from "@/components/ui/kolam/dropdown-menu";
import { Field } from "@/components/ui/kolam/form";
import { HoverPreview } from "@/components/ui/kolam/hover-preview";
import { Input } from "@/components/ui/kolam/input";
import { Popover } from "@/components/ui/kolam/popover";
import { Select } from "@/components/ui/kolam/select";
import { Sheet } from "@/components/ui/kolam/sheet";
import { Slider } from "@/components/ui/kolam/slider";
import { toast } from "@/components/ui/kolam/toast";
import { Tooltip } from "@/components/ui/kolam/tooltip";
import { Fill, Row, cities, rupees } from "./shared";

const menu: MenuItem[] = [
  { label: "Rename", icon: <TbPencil />, shortcut: "R", onSelect: () => toast("Rename chosen") },
  { label: "Duplicate", icon: <TbCopy />, onSelect: () => toast("Duplicated") },
  {
    label: "Move to",
    icon: <TbFolder />,
    items: [
      { label: "Drafts", onSelect: () => toast("Moved to Drafts") },
      { label: "Archive", onSelect: () => toast("Moved to Archive") },
      {
        label: "Shared",
        items: [
          { label: "Design team", onSelect: () => toast("Moved to Design team") },
          { label: "Everyone", onSelect: () => toast("Moved to Everyone") },
        ],
      },
    ],
  },
  { type: "separator" },
  {
    label: "Delete",
    icon: <TbTrash />,
    destructive: true,
    onSelect: () => toast({ title: "Deleted", action: { label: "Undo", onClick: () => toast("Restored") } }),
  },
];

const demos: Record<string, ReactNode> = {
  dialog: (
    <Row>
      <Dialog
        title="Edit profile"
        description="Shown to people you work with"
        trigger={<Button variant="outline">Edit profile</Button>}
        footer={(close) => (
          <Button
            onClick={() => {
              close();
              toast({ title: "Profile saved", tone: "success" });
            }}
          >
            Save profile
          </Button>
        )}
      >
        <div className="grid gap-4">
          <Field name="n" label="Name" required>
            {(p) => <Input {...p} defaultValue="Dev Pillai" />}
          </Field>
          <Field name="c" label="City" required>
            {(p) => <Select {...p} options={cities} defaultValue="kochi" />}
          </Field>
        </div>
      </Dialog>
      <Dialog
        alert
        title="Delete this project?"
        trigger={<Button variant="destructive">Delete project</Button>}
        footer={(close) => (
          <>
            <Button variant="ghost" onClick={close}>
              Keep project
            </Button>
            <Button variant="destructive" onClick={close}>
              Delete project
            </Button>
          </>
        )}
      >
        All 14 files are removed for everyone. This cannot be undone.
      </Dialog>
    </Row>
  ),

  sheet: (
    <Row>
      {(["right", "left"] as const).map((s) => (
        <Sheet
          key={s}
          side={s}
          title="Filters"
          trigger={<Button variant="outline">Open from the {s}</Button>}
          footer={(close) => <Button onClick={close}>Show results</Button>}
        >
          <div className="grid gap-6">
            <Slider label="Price" defaultValue={[500, 2000]} max={5000} step={100} format={rupees} />
            <Checkbox label="In stock only" />
          </div>
        </Sheet>
      ))}
    </Row>
  ),

  drawer: (
    <Drawer title="Add to playlist" trigger={<Button variant="outline">Open drawer</Button>}>
      {(close) => (
        <div className="grid gap-1">
          {["Morning", "Long drives", "Focus"].map((p) => (
            <Button
              key={p}
              variant="ghost"
              className="justify-start"
              onClick={() => {
                close();
                toast(`Added to ${p}`);
              }}
            >
              <TbPlaylist />
              {p}
            </Button>
          ))}
        </div>
      )}
    </Drawer>
  ),

  popover: (
    <Popover label="Rename file" trigger={<Button variant="outline">Rename</Button>}>
      {(close) => (
        <div className="grid w-60 gap-3">
          <Input aria-label="File name" defaultValue="floor-plan" />
          <Button size="sm" onClick={close}>
            Rename file
          </Button>
        </div>
      )}
    </Popover>
  ),

  "hover-preview": (
    <p className="text-base">
      Reviewed by{" "}
      <HoverPreview
        trigger={
          <a href="/components/hover-preview" className="font-medium text-primary underline underline-offset-4">
            Priya Raman
          </a>
        }
      >
        <div className="flex gap-3">
          <Avatar name="Priya Raman" size={44} />
          <div>
            <p className="font-semibold">Priya Raman</p>
            <p className="text-muted-foreground">Leads design at Neem Labs</p>
          </div>
        </div>
      </HoverPreview>
    </p>
  ),

  tooltip: (
    <Row>
      <Tooltip content="Search" shortcut={["mod", "K"]}>
        <Button variant="outline" size="icon" aria-label="Search">
          <TbSearch />
        </Button>
      </Tooltip>
      <Tooltip content="Settings" placement="right">
        <Button variant="outline" size="icon" aria-label="Settings">
          <TbSettings />
        </Button>
      </Tooltip>
    </Row>
  ),

  "dropdown-menu": (
    <DropdownMenu
      items={menu}
      trigger={
        <Button variant="outline">
          Options
          <TbChevronDown />
        </Button>
      }
    />
  ),

  "context-menu": (
    <ContextMenu items={menu} className="w-full max-w-md rounded-lg">
      <Fill className="h-36 border-2 border-dashed border-input bg-card text-muted-foreground">Right-click here</Fill>
    </ContextMenu>
  ),
};

export default demos;
