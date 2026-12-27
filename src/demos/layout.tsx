import { kolamImage } from "@/components/kolam";
import { type ReactNode, useState } from "react";
import { TbChevronDown, TbArchive, TbTrash, TbRefresh, TbArrowRight, TbScan } from "react-icons/tb";
import { toast } from "@/components/ui/kolam/toast";
import { Avatar } from "@/components/ui/kolam/avatar";
import { VirtualList } from "@/components/ui/kolam/virtual-list";
import { SwipeActions } from "@/components/ui/kolam/swipe-actions";
import { CardStack } from "@/components/ui/kolam/card-stack";
import { FolderCard } from "@/components/ui/kolam/folder-card";
import { Accordion } from "@/components/ui/kolam/accordion";
import { AspectRatio } from "@/components/ui/kolam/aspect-ratio";
import { Button } from "@/components/ui/kolam/button";
import { Card } from "@/components/ui/kolam/card";
import { Checkbox } from "@/components/ui/kolam/checkbox";
import { Collapsible } from "@/components/ui/kolam/collapsible";
import { Direction } from "@/components/ui/kolam/direction";
import { DropdownMenu } from "@/components/ui/kolam/dropdown-menu";
import { Input } from "@/components/ui/kolam/input";
import { Item } from "@/components/ui/kolam/item";
import { LogoCarousel } from "@/components/ui/kolam/logo-carousel";
import { Resizable } from "@/components/ui/kolam/resizable";
import { ScrollArea } from "@/components/ui/kolam/scroll-area";
import { Separator } from "@/components/ui/kolam/separator";
import { Switch } from "@/components/ui/kolam/switch";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import BentoDemo from "./bento-demo";
import FloatingDemo from "./floating-demo";
import { Fill, LOGOS, Row, SelectState, lorem, art } from "./shared";

/* Drawn wide, so a wider frame gradually uncovers more of the pattern until it fills 16:9. */
const wideArt = kolamImage(21, "#ededed", "#2b2b2b", 17, 1280, 720, true);

const PLACES = ["Stepwell at dawn", "Harbour steps", "Tea hills", "Old market"].map((label, i) => ({
  id: label,
  label,
  content: (
    <div className="flex h-full flex-col">
      <img src={art[i]} alt="" draggable={false} className="min-h-0 flex-1 object-cover" />
      <p className="px-5 py-4 font-medium">{label}</p>
    </div>
  ),
}));
function CardStackDemo() {
  const [kept, setKept] = useState(0);
  const [round, setRound] = useState(0);
  return (
    <div className="grid w-full justify-items-center gap-10">
      <CardStack key={round} label="Places to visit" cards={PLACES} onSwipe={(_, way) => way === "right" && setKept((n) => n + 1)}>
        <div className="grid justify-items-center gap-4 text-center">
          <p className="font-medium">
            You kept {kept} of {PLACES.length}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setKept(0);
              setRound(round + 1);
            }}
          >
            <TbRefresh />
            Start again
          </Button>
        </div>
      </CardStack>
      <p className="text-[13px] text-muted-foreground">Swipe right to keep a place, or left to pass.</p>
    </div>
  );
}

function SwipeDemo() {
  const [mail, setMail] = useState([
    { from: "Priya Raman", text: "The new drafts are ready to look at" },
    { from: "Dev Pillai", text: "Can we move the call to Thursday?" },
    { from: "Asha Menon", text: "Receipt for the train tickets" },
  ]);
  const remove = (from: string, title: string) => {
    const before = mail;
    setMail(mail.filter((m) => m.from !== from));
    toast({ title, action: { label: "Undo", onClick: () => setMail(before) } });
  };
  return (
    <div className="w-full max-w-md divide-y divide-border overflow-hidden rounded-lg bg-card shadow-raised">
      {mail.map((m) => (
        <SwipeActions
          key={m.from}
          label={m.from}
          actions={[
            { label: "Archive", icon: <TbArchive />, onSelect: () => remove(m.from, "Archived") },
            { label: "Delete", icon: <TbTrash />, tone: "destructive", onSelect: () => remove(m.from, "Deleted") },
          ]}
        >
          <div className="flex items-center gap-3 p-3.5">
            <Avatar name={m.from} size={36} />
            <div className="min-w-0">
              <p className="font-medium">{m.from}</p>
              <p className="truncate text-muted-foreground">{m.text}</p>
            </div>
          </div>
        </SwipeActions>
      ))}
      {!mail.length && <p className="p-8 text-center text-sm text-muted-foreground">All done</p>}
    </div>
  );
}

const ROWS = Array.from({ length: 50000 }, (_, i) => ({ id: `ORD-${String(i + 1).padStart(5, "0")}`, amount: 120 + ((i * 7919) % 9800) }));

const demos: Record<string, ReactNode> = {
  "bento-grid": <BentoDemo />,

  "floating-icons": <FloatingDemo />,

  card: (
    <Card
      className="max-w-md"
      title="Share project"
      description="People you invite can edit"
      footer={
        <>
          <Button variant="ghost">Cancel</Button>
          <Button>Send invite</Button>
        </>
      }
    >
      <Input aria-label="Email" placeholder="name@example.com" />
    </Card>
  ),

  accordion: (
    <Accordion
      defaultOpen={["a"]}
      items={[
        {
          id: "a",
          title: "What are the dots for?",
          content: "They set the size and symmetry before any line is drawn.",
        },
        { id: "b", title: "Why rice flour?", content: lorem },
        { id: "c", title: "How long does it last?", content: "About a day." },
      ]}
    />
  ),

  collapsible: (
    <Collapsible className="max-w-md rounded-lg border border-border bg-card p-4" trigger="Advanced options">
      <div className="grid gap-3 pt-4">
        <Checkbox label="Keep original files" />
        <Checkbox label="Skip hidden folders" />
      </div>
    </Collapsible>
  ),

  "aspect-ratio": (
    <SelectState init={["1"]}>
      {(v, set) => (
        <div className="grid w-full justify-items-center gap-6">
          <AspectRatio ratio={+v[0]} className="h-[min(20rem,48vw)] w-auto max-w-full">
            <img src={wideArt} alt="A kolam that fills the frame" />
          </AspectRatio>
          <ToggleGroup
            label="Shape"
            value={v}
            onValueChange={set}
            options={[
              { value: "1", label: "Square" },
              { value: "1.3333", label: "4:3" },
              { value: "1.7778", label: "16:9" },
            ]}
          />
        </div>
      )}
    </SelectState>
  ),

  "logo-carousel": <LogoCarousel logos={LOGOS} />,

  separator: (
    <div className="grid w-full max-w-md gap-5">
      <Separator />
      <Separator label="or" />
      <div className="flex h-5 gap-3 text-sm">
        Docs
        <Separator vertical />
        API
        <Separator vertical />
        Help
      </div>
    </div>
  ),

  "scroll-area": (
    <ScrollArea label="Cities" className="h-48 w-64 rounded-lg border border-border bg-card p-2">
      {Array.from({ length: 24 }, (_, i) => (
        <Item key={i} title={`Row ${i + 1}`} />
      ))}
    </ScrollArea>
  ),

  resizable: (
    <Resizable
      className="h-52"
      defaultSize={35}
      first={<Fill className="rounded-none bg-card">Files</Fill>}
      second={
        <Resizable
          vertical
          className="h-full rounded-none border-0"
          first={<Fill className="rounded-none bg-card">Editor</Fill>}
          second={<Fill className="rounded-none bg-card">Terminal</Fill>}
        />
      }
    />
  ),

  direction: (
    <SelectState init={["rtl"]}>
      {(v, set) => {
        const ar = v[0] === "rtl";
        return (
          <div className="grid w-full max-w-md justify-items-center gap-5">
            <Direction dir={ar ? "rtl" : "ltr"} className="w-full">
              <Card
                title={ar ? "الإعدادات" : "Settings"}
                description={ar ? "غيّر لغة الواجهة" : "Change the interface language"}
              >
                <Row>
                  <Switch label={ar ? "الإشعارات" : "Notifications"} defaultChecked />
                  <DropdownMenu
                    trigger={
                      <Button variant="outline">
                        {ar ? "المزيد" : "More"}
                        <TbChevronDown />
                      </Button>
                    }
                    items={
                      ar
                        ? [{ label: "نسخ" }, { label: "نقل إلى", items: [{ label: "الأرشيف" }] }]
                        : [{ label: "Copy" }, { label: "Move to", items: [{ label: "Archive" }] }]
                    }
                  />
                </Row>
              </Card>
            </Direction>
            <ToggleGroup
              label="Direction"
              value={v}
              onValueChange={set}
              options={[
                { value: "ltr", label: "Left to right" },
                { value: "rtl", label: "Right to left" },
              ]}
            />
          </div>
        );
      }}
    </SelectState>
  ),

  "card-stack": <CardStackDemo />,

  "folder-card": (
    <FolderCard
      // Room above for the sheets when they fan out.
      className="mt-36"
      title="AI tokenizer"
      subtitle="Text, images and sound"
      description="See how a model splits what you give it, compare models side by side, and find out what a prompt will cost."
      icon={<TbScan />}
      badge="5 tools"
      listLabel="Inside"
      sheets={[
        { title: "Text tokenizer", note: "Words into subwords", tag: "Tool 1", href: "#text", color: "#9333ea" },
        { title: "Model comparison", note: "One prompt, many models", tag: "Tool 2", href: "#compare", color: "#10b981" },
        { title: "Image tokenizer", note: "Pictures into patches", tag: "Tool 3", href: "#image", color: "#2563eb" },
        { title: "Audio tokenizer", note: "Sound into codes", tag: "Tool 4", href: "#audio", color: "#f59e0b" },
        { title: "Token efficiency", note: "Shorter, cheaper prompts", tag: "Tool 5", href: "#cost", color: "#0d9488" },
      ]}
      action={
        <Button className="justify-between" onClick={() => toast("Opening the tokenizer")}>
          Explore the tokenizer
          <TbArrowRight />
        </Button>
      }
    />
  ),

  "swipe-actions": <SwipeDemo />,

  "virtual-list": (
    <div className="w-full max-w-md overflow-hidden rounded-lg bg-card text-sm shadow-raised">
      <p className="border-b border-border px-4 py-3 font-medium">{ROWS.length.toLocaleString("en-IN")} orders</p>
      <VirtualList label="Orders" items={ROWS} rowHeight={44} itemKey={(r) => r.id}>
        {(r) => (
          <div className="flex h-full items-center justify-between border-b border-border px-4 tabular-nums">
            <span>{r.id}</span>
            <span className="text-muted-foreground">₹{r.amount.toLocaleString("en-IN")}</span>
          </div>
        )}
      </VirtualList>
    </div>
  ),
};

export default demos;
