import { kolamImage } from "@/components/kolam";
import { type ReactNode } from "react";
import { TbChevronDown } from "react-icons/tb";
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
import { Fill, LOGOS, Row, SelectState, lorem } from "./shared";

/* Drawn wide, so a wider frame gradually uncovers more of the pattern until it fills 16:9. */
const wideArt = kolamImage(21, "#ededed", "#2b2b2b", 17, 1280, 720, true);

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
};

export default demos;
