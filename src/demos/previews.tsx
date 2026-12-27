import { TbHeart } from "react-icons/tb";
import { lists } from "./receipt-demo";
import { floatIcons } from "./floating-demo";
import { GlobeStill } from "./globe-still";
import { type ReactNode, useEffect, useState } from "react";
import {
  TbArchive,
  TbCheck,
  TbChevronLeft,
  TbChevronRight,
  TbAlertCircle,
  TbCircleCheck,
  TbCopy,
  TbFileText,
  TbGitBranch,
  TbPencil,
  TbPlayerPlay,
  TbRocket,
  TbSearch,
  TbSettings,
  TbTrash,
  TbUserPlus,
  TbX,
} from "react-icons/tb";
import { NumberInput } from "@/components/ui/kolam/number-input";
import { FestivalEffects } from "@/components/ui/kolam/festival-effects";
import { Alert } from "@/components/ui/kolam/alert";
import { AspectRatio } from "@/components/ui/kolam/aspect-ratio";
import { Avatar, AvatarGroup } from "@/components/ui/kolam/avatar";
import { Button } from "@/components/ui/kolam/button";
import { Calendar } from "@/components/ui/kolam/calendar";
import { Chart } from "@/components/ui/kolam/chart";
import { Checkbox } from "@/components/ui/kolam/checkbox";
import { Collapsible } from "@/components/ui/kolam/collapsible";
import { AudioStream } from "@/components/ui/kolam/audio-stream";
import { FloatingIcons } from "@/components/ui/kolam/floating-icons";
import { WorkflowQueue } from "@/components/ui/kolam/workflow-queue";
import { HalftoneDots } from "@/components/ui/kolam/halftone-dots";
import { Input } from "@/components/ui/kolam/input";
import { InputOTP } from "@/components/ui/kolam/input-otp";
import { Kbd } from "@/components/ui/kolam/kbd";
import { GlyphClock } from "@/components/ui/kolam/glyph-clock";
import { KolamPattern } from "@/components/ui/kolam/kolam-pattern";
import { LiquidGradient } from "@/components/ui/kolam/liquid-gradient";
import { MatrixRain } from "@/components/ui/kolam/matrix-rain";
import { Message } from "@/components/ui/kolam/message";
import { MorphingIcon, type MorphIconName } from "@/components/ui/kolam/morphing-icons";
import { ImmerseCard } from "@/components/ui/kolam/immerse-card";
import { HoverCard } from "@/components/ui/kolam/hover-card";
import { PaymentCard } from "@/components/ui/kolam/payment-card";
import { Progress } from "@/components/ui/kolam/progress";
import { QRCode } from "@/components/ui/kolam/qr-code";
import { QRTree } from "@/components/ui/kolam/qr-tree";
import { TrackReceipt } from "@/components/ui/kolam/track-receipt";
import { RadioGroup } from "@/components/ui/kolam/radio-group";
import { ReasoningSteps } from "@/components/ui/kolam/reasoning-steps";
import { Skeleton } from "@/components/ui/kolam/skeleton";
import { Slider } from "@/components/ui/kolam/slider";
import { StreamingText } from "@/components/ui/kolam/streaming-text";
import { Textarea } from "@/components/ui/kolam/textarea";
import { cn } from "@/lib/utils";
import { ImageGeneration } from "@/components/ui/kolam/image-generation";
import { ProductCards } from "@/components/ui/kolam/product-cards";
import { RegionMap } from "@/components/ui/kolam/region-map";
import { BentoCard, BentoShield, BentoWorkflow } from "@/components/ui/kolam/bento-grid";
import { products } from "./products";
import { scenes } from "./scenes";
import { art } from "./shared";

/*
 * Small versions for the home page. `width` is the space the preview is laid out in before it is
 * scaled to fit its card. Leave `el` out to show the component's own demo.
 */
export type Preview = { width?: number; el?: ReactNode };

/** Stands in for a popup, since real ones only appear on a click. */
const Panel = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn("rounded-lg bg-popover text-sm text-popover-foreground shadow-popup", className)}>{children}</div>
);
const MenuRow = ({
  icon,
  children,
  end,
  on,
  className,
}: {
  icon?: ReactNode;
  children: ReactNode;
  end?: ReactNode;
  on?: boolean;
  className?: string;
}) => (
  <div className={cn("flex h-9 items-center gap-2.5 rounded-sm px-2.5", on && "bg-accent", className)}>
    {icon && <span className="text-muted-foreground">{icon}</span>}
    <span className="flex-1 whitespace-nowrap">{children}</span>
    {end && <span className="ps-6 text-xs text-muted-foreground">{end}</span>}
  </div>
);
const Pointer = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={cn("absolute size-6 drop-shadow", className)} aria-hidden>
    <path d="M5 3l14 8-6.500 1.500L9.500 19z" fill="var(--foreground)" stroke="var(--background)" strokeWidth="1.500" />
  </svg>
);
const menu = (
  <Panel className="w-56 p-1.5">
    <MenuRow icon={<TbPencil />} end="R">
      Rename
    </MenuRow>
    <MenuRow icon={<TbCopy />} on>
      Duplicate
    </MenuRow>
    <MenuRow icon={<TbArchive />}>Archive</MenuRow>
    <MenuRow icon={<TbTrash />} className="text-destructive">
      Delete
    </MenuRow>
  </Panel>
);

const shapes: MorphIconName[][] = [
  ["menu", "close", "check"],
  ["play", "pause", "arrow-right"],
  ["plus", "minus", "chevron-down"],
];
function Morphs() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setStep((n) => n + 1), 1500);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className="flex gap-4">
      {shapes.map((set, i) => (
        <span key={i} className="grid size-18 place-items-center rounded-xl bg-card shadow-raised">
          <MorphingIcon name={set[step % 3]} size={34} />
        </span>
      ))}
    </div>
  );
}
function Loading() {
  const [value, setValue] = useState(24);
  useEffect(() => {
    const t = window.setInterval(() => setValue((n) => (n >= 96 ? 24 : n + 18)), 1400);
    return () => window.clearInterval(t);
  }, []);
  return <Progress label="Uploading photos" value={value} />;
}

export const previews: Record<string, Preview> = {
  "input-otp": { width: 400, el: <InputOTP defaultValue="482" /> },
  "navigation-menu": {
    width: 480,
    el: (
      <div className="grid w-full gap-2.5 text-sm font-medium">
        <div className="flex gap-1">
          <span className="rounded-md bg-accent px-3 py-2">Products</span>
          <span className="px-3 py-2">Resources</span>
          <span className="px-3 py-2">Pricing</span>
        </div>
        <Panel className="flex gap-2 p-2.5">
          <img src={art[0]} alt="" className="h-32 w-36 rounded-md object-cover" />
          <div className="grid flex-1 grid-cols-2 content-center gap-4 px-3">
            {[
              ["Editor", "Write together"],
              ["Tables", "Sort and group"],
              ["Agents", "Plans and traces"],
              ["Forms", "Checked for you"],
            ].map(([a, b]) => (
              <span key={a}>
                {a}
                <span className="block text-[13px] font-normal text-muted-foreground">{b}</span>
              </span>
            ))}
          </div>
        </Panel>
      </div>
    ),
  },
  video: {
    width: 400,
    el: (
      <div className="relative w-full overflow-hidden rounded-xl">
        <img src={art[0]} alt="" className="aspect-video w-full object-cover" />
        <span className="absolute top-1/2 left-1/2 grid size-16 -translate-1/2 place-items-center rounded-full bg-white/95 text-2xl text-[#1a1a1a]">
          <TbPlayerPlay />
        </span>
        <span className="absolute inset-x-5 bottom-4 h-1 rounded-full bg-white/35">
          <span className="block h-full w-2/5 rounded-full bg-[#f4c04e]" />
        </span>
      </div>
    ),
  },
  carousel: {
    width: 520,
    el: (
      <div className="flex w-full items-center justify-center gap-3">
        {[4, 1, 5].map((n, i) => (
          <img
            key={n}
            src={art[n]}
            alt=""
            className={cn("w-48 rounded-lg object-cover", i === 1 ? "aspect-4/3" : "aspect-4/3 scale-90 opacity-45")}
          />
        ))}
      </div>
    ),
  },
  "ai-editor": { width: 560 },
  "morphing-icons": { width: 320, el: <Morphs /> },
  "command-menu": {
    width: 420,
    el: (
      <Panel className="w-full p-1.5">
        <div className="mb-1.5 flex h-10 items-center gap-2.5 border-b border-border px-2.5 text-base">
          <TbSearch className="text-muted-foreground" />
          inv
        </div>
        <MenuRow on icon={<TbUserPlus />}>
          Invite someone
        </MenuRow>
        <MenuRow icon={<TbFileText />} end={<Kbd keys={["mod", "I"]} />}>
          New invoice
        </MenuRow>
        <MenuRow icon={<TbSettings />}>Invoice settings</MenuRow>
      </Panel>
    ),
  },
  toast: {
    width: 360,
    el: (
      <div className="grid w-full gap-2">
        <Panel className="flex items-center gap-3 p-3.5 font-medium">
          <TbCircleCheck className="text-base text-success" />
          Changes saved
        </Panel>
        <Panel className="flex items-center gap-3 p-3.5">
          <TbAlertCircle className="text-base text-destructive" />
          <span className="flex-1">
            <b className="font-medium">Could not connect</b>
            <span className="block text-muted-foreground">Check your network</span>
          </span>
          <TbX className="text-muted-foreground" />
        </Panel>
      </div>
    ),
  },
  conversation: {
    width: 380,
    el: (
      <div className="grid w-full gap-3">
        <Message from="user">Can I use just one component?</Message>
        <Message from="assistant" name="Assistant">
          <p>Yes. Copy its file and import it.</p>
        </Message>
        <Message from="user">Perfect</Message>
      </div>
    ),
  },
  "halftone-dots": { width: 440, el: <HalftoneDots src={art[1]} gap={8} className="h-60 bg-transparent" /> },
  // A drawing of it, because the real one covers the whole window.
  "idle-snow": {
    width: 340,
    el: (
      <div className="relative w-full rounded-xl border border-border bg-card p-5">
        <svg viewBox="0 0 300 26" className="absolute inset-x-3 -top-4 text-[#e6eaee]" aria-hidden>
          <path
            d="M0 22C6 8 26 5 52 7S104 3 146 5s74-3 104 0 44 5 50 17c-30 5-54-1-88 2s-70-3-108 0-70-3-104-2Z"
            fill="currentColor"
            stroke="rgb(110 130 155 / .4)"
          />
        </svg>
        <p className="pt-1 font-medium">Gone for a while?</p>
        <p className="mt-1 text-sm text-muted-foreground">Move the pointer across the snow to brush it away.</p>
      </div>
    ),
  },
  "audio-stream": { width: 460, el: <AudioStream /> },
  sound: {
    width: 300,
    el: (
      <div className="flex h-28 items-center gap-2">
        {[22, 40, 68, 48, 92, 60, 100, 74, 46, 82, 54, 34, 20].map((h, i) => (
          <span
            key={i}
            className="w-2.5 origin-center animate-[bars_1.3s_ease-in-out_infinite] rounded-full bg-primary"
            style={{ height: `${h}%`, animationDelay: `${i * -130}ms` }}
          />
        ))}
      </div>
    ),
  },

  "kolam-pattern": { width: 440, el: <KolamPattern className="h-60 rounded-lg" /> },
  "matrix-rain": { width: 440, el: <MatrixRain className="h-60 rounded-lg" /> },
  "liquid-gradient": { width: 440, el: <LiquidGradient className="h-60 rounded-lg" /> },
  "glyph-clock": { width: 440, el: <GlyphClock className="h-60 rounded-lg" /> },

  "agent-map": { width: 720 },
  "product-cards": { width: 500, el: <ProductCards products={products.slice(0, 2)} /> },
  composer: { width: 520 },
  "image-generation": { width: 360, el: <ImageGeneration {...scenes[1]} progress={100} onRetry={() => {}} /> },
  weather: { width: 440 },
  conversion: { width: 440 },
  "document-agent": { width: 720 },
  "streaming-text": {
    width: 340,
    el: (
      <p className="min-h-24 w-full text-lg leading-8">
        <StreamingText text="One unbroken line loops around every dot and returns to where it began." />
      </p>
    ),
  },
  "inline-citations": { width: 460 },
  "code-block": { width: 500 },

  "trace-waterfall": { width: 640 },
  "task-list": { width: 440 },
  "workflow-queue": { width: 520, el: <WorkflowQueue icon={<TbRocket />} badge={<TbGitBranch />} /> },
  "plan-card": { width: 480 },
  "question-card": { width: 480 },
  "reasoning-steps": {
    width: 340,
    el: (
      <ReasoningSteps
        thinking
        steps={[
          { title: "Reading the failing test" },
          { title: "Checking how dates are stored" },
          { title: "Comparing time zones" },
        ]}
      />
    ),
  },
  "chat-history": { width: 288 },
  message: { width: 460 },
  "chat-input": { width: 440 },

  table: { width: 560 },
  "crm-table": { width: 860 },
  "grouped-table": { width: 560 },
  "kanban-board": { width: 680 },
  chart: {
    width: 460,
    el: (
      <Chart
        type="bar"
        title="Orders"
        height={190}
        x="day"
        series={[{ key: "n", label: "Orders" }]}
        data={[42, 58, 51, 74, 69, 88, 96].map((n, i) => ({
          day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
          n,
        }))}
      />
    ),
  },
  "region-map": {
    width: 330,
    el: (
      <RegionMap
        label="Orders by state"
        values={{
          TN: 9,
          KA: 8,
          MH: 8,
          KL: 5,
          TS: 5,
          AP: 4,
          DL: 7,
          GJ: 5,
          UP: 6,
          WB: 4,
          RJ: 3,
          MP: 2,
          PB: 3,
          OD: 2,
          BR: 2,
          AS: 2,
          LA: 1,
          JK: 1,
        }}
        className="[&>*:not(svg)]:hidden"
      />
    ),
  },
  item: { width: 420 },
  avatar: {
    width: 340,
    el: (
      <div className="flex items-center gap-6">
        <Avatar name="Priya Raman" size={64} status="online" />
        <AvatarGroup size={52} max={3} people={["Fatima Khan", "Dev Pillai", "Mei Lin"].map((name) => ({ name }))} />
      </div>
    ),
  },
  badge: { width: 320 },
  marker: { width: 420 },
  kbd: {
    width: 200,
    el: <Kbd keys={["mod", "K"]} className="gap-3 [&_kbd]:h-16 [&_kbd]:min-w-16 [&_kbd]:rounded-lg [&_kbd]:text-xl" />,
  },
  attachment: { width: 420 },
  "image-gallery": { width: 520 },
  lightbox: {
    width: 440,
    el: (
      <Panel className="w-full overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5">
          <span>
            <b className="font-medium">Festival</b> <span className="text-muted-foreground">6 of 6</span>
          </span>
          <TbX className="text-muted-foreground" />
        </div>
        <div className="relative">
          <img src={art[5]} alt="" className="h-52 w-full object-cover" />
          <TbChevronLeft className="absolute start-3 top-1/2 -translate-y-1/2 text-2xl text-white" />
          <TbChevronRight className="absolute end-3 top-1/2 -translate-y-1/2 text-2xl text-white" />
        </div>
      </Panel>
    ),
  },
  "qr-code": {
    width: 200,
    el: <QRCode value="https://example.com/kolam" size={180} shape="rounded" logo={<TbHeart />} />,
  },
  "qr-tree": {
    width: 230,
    el: <QRTree value="https://example.com" season="autumn" animate={false} className="w-56" />,
  },
  "track-receipt": { width: 320, el: <TrackReceipt tracks={lists["Last month"].slice(0, 5)} period="Last month" /> },
  globe: { width: 230, el: <GlobeStill /> },
  "immerse-card": {
    width: 360,
    el: (
      <ImmerseCard
        logo={
          <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Logo placeholder">
            <rect
              x="2"
              y="2"
              width="60"
              height="60"
              rx="12"
              fill="none"
              stroke="#9aa5b5"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          </svg>
        }
        title="Cloud-Native Data at Scale"
        description="Resilient analytics ecosystems, modern lakehouse architectures, and enterprise data foundations built for performance and growth."
        tags={["Data Engineering", "Analytics Platforms", "Cloud Scalability"]}
      />
    ),
  },
  "hover-card": { width: 340, el: <HoverCard title="Card title" href="#" /> },
  "payment-card": {
    width: 330,
    el: <PaymentCard number="4000 1234 5678 9010" holder="Asha Raman" expiry="09/31" issuer="Northfold" theme="ink" />,
  },
  advertisement: { width: 480 },

  form: { width: 420 },
  input: { width: 340 },
  "phone-input": { width: 320 },
  "input-dissolve": { width: 380 },
  textarea: {
    width: 360,
    el: (
      <Textarea
        aria-label="Notes"
        defaultValue={"The tour felt quick.\nOne note on the third step: the button moved while I was reaching for it."}
      />
    ),
  },
  "tag-input": { width: 340 },
  "signature-pad": {
    width: 380,
    el: (
      <div className="w-full rounded-lg bg-card p-6 shadow-raised">
        <svg viewBox="0 0 300 100" fill="none" className="w-full">
          <path d="M20 82H280" stroke="var(--border)" />
          <path
            pathLength={1}
            strokeDasharray="1 1"
            className="animate-draw"
            style={{ animationDuration: "1.200s" }}
            d="M36 66C44 24 62 12 66 26S46 84 58 74s20-44 30-38-10 34 2 32 14-26 24-24-4 26 8 22 12-20 22-18 0 20 12 16 14-34 26-46 10 22 0 44 22 4 32-6 26-6 46-10"
            stroke="currentColor"
            strokeWidth="2.600"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
  },
  button: { width: 460 },
  "pill-button": { width: 620 },
  "toggle-group": { width: 360 },
  toolbar: { width: 300 },
  checkbox: { width: 260 },
  "radio-group": {
    width: 320,
    el: (
      <RadioGroup
        cards
        className="w-full"
        label="Plan"
        defaultValue="team"
        options={[
          { value: "solo", label: "Solo", description: "One person, five projects" },
          { value: "team", label: "Team", description: "Up to ten people" },
        ]}
      />
    ),
  },
  switch: { width: 340 },
  slider: {
    width: 320,
    el: (
      <div className="grid w-full gap-7">
        <Slider label="Volume" defaultValue={64} format={(n) => `${n}%`} />
        <Slider label="Price" defaultValue={[20, 70]} format={(n) => `₹${n * 50}`} />
      </div>
    ),
  },
  "magnetic-dropzone": { width: 400 },

  select: {
    width: 260,
    el: (
      <div className="grid w-full gap-1.5">
        <div className="flex h-10 items-center rounded-md border border-ring bg-field px-3 text-sm">Chennai</div>
        <Panel className="p-1.5">
          <MenuRow on end={<TbCheck />}>
            Chennai
          </MenuRow>
          <MenuRow>Bengaluru</MenuRow>
          <MenuRow>Kochi</MenuRow>
        </Panel>
      </div>
    ),
  },
  combobox: {
    width: 280,
    el: (
      <div className="grid w-full gap-1.5">
        <div className="flex h-10 items-center rounded-md border border-ring bg-field px-3 text-sm">
          pu
          <span className="h-4 w-px animate-caret bg-foreground" />
        </div>
        <Panel className="p-1.5">
          <MenuRow on end="Maharashtra">
            Pune
          </MenuRow>
          <MenuRow className="text-muted-foreground">Add "pu"</MenuRow>
        </Panel>
      </div>
    ),
  },
  "multi-select": { width: 340 },
  "filter-chips": { width: 380 },
  calendar: { width: 300, el: <Calendar value={new Date()} /> },
  "seat-map": { width: 460 },
  "color-palette": { width: 640 },
  "color-picker": { width: 250 },
  "logo-picker": { width: 420 },
  "emoji-picker": { width: 330 },

  "floating-icons": {
    width: 720,
    el: (
      <FloatingIcons icons={floatIcons}>
        <p className="text-5xl font-medium tracking-tight">Start small, ship often</p>
      </FloatingIcons>
    ),
  },
  "bento-grid": {
    width: 620,
    el: (
      <div className="grid w-full grid-cols-5 gap-3">
        <BentoCard title="Automated workflows" className="col-span-3!">
          <BentoWorkflow />
        </BentoCard>
        <BentoCard title="Locked down" className="col-span-2!">
          <BentoShield />
        </BentoCard>
      </div>
    ),
  },
  card: { width: 420 },
  accordion: { width: 440 },
  collapsible: {
    width: 340,
    el: (
      <Collapsible defaultOpen className="rounded-lg bg-card p-4 shadow-raised" trigger="Advanced options">
        <div className="grid gap-3 pt-4">
          <Checkbox label="Keep original files" defaultChecked />
          <Checkbox label="Skip hidden folders" />
        </div>
      </Collapsible>
    ),
  },
  "aspect-ratio": {
    width: 460,
    el: (
      <div className="grid w-full grid-cols-[1fr_1.330fr_1.780fr] gap-3">
        <AspectRatio ratio={1}>
          <img src={art[3]} alt="" />
        </AspectRatio>
        <AspectRatio ratio={4 / 3}>
          <img src={art[5]} alt="" />
        </AspectRatio>
        <AspectRatio ratio={16 / 9}>
          <img src={art[0]} alt="" />
        </AspectRatio>
      </div>
    ),
  },
  "logo-carousel": { width: 420 },
  separator: { width: 300 },
  "scroll-area": { width: 270 },
  resizable: { width: 460 },
  direction: { width: 420 },

  tabs: { width: 400 },
  breadcrumb: { width: 380 },
  pagination: { width: 400 },
  sidebar: { width: 480 },
  menubar: { width: 260 },

  dialog: {
    width: 360,
    el: (
      <Panel className="w-full p-5">
        <p className="text-base font-semibold">Delete this project?</p>
        <p className="mt-1 text-muted-foreground">All 14 files are removed for everyone.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" size="sm">
            Keep it
          </Button>
          <Button variant="destructive" size="sm">
            Delete
          </Button>
        </div>
      </Panel>
    ),
  },
  sheet: {
    width: 420,
    el: (
      <div className="flex h-60 w-full justify-end overflow-hidden rounded-lg bg-muted">
        <Panel className="grid h-full w-1/2 content-start gap-5 rounded-none p-5">
          <b className="text-base font-semibold">Filters</b>
          <Slider label="Price" defaultValue={60} />
          <Checkbox label="In stock only" defaultChecked />
        </Panel>
      </div>
    ),
  },
  drawer: {
    width: 380,
    el: (
      <div className="flex h-60 w-full items-end overflow-hidden rounded-lg bg-muted">
        <Panel className="grid w-full gap-1 rounded-b-none p-4 pt-3">
          <span className="mx-auto mb-2 h-1.5 w-11 rounded-full bg-input" />
          <b className="px-2.5 pb-1 text-base font-semibold">Add to playlist</b>
          <MenuRow>Morning</MenuRow>
          <MenuRow on>Long drives</MenuRow>
        </Panel>
      </div>
    ),
  },
  popover: {
    width: 280,
    el: (
      <div className="grid w-full justify-items-center gap-2">
        <Button variant="outline">Rename</Button>
        <Panel className="grid w-full gap-3 p-4">
          <Input aria-label="File name" defaultValue="floor-plan" />
          <Button size="sm">Rename file</Button>
        </Panel>
      </div>
    ),
  },
  "hover-preview": {
    width: 300,
    el: (
      <div className="grid w-full gap-2">
        <span className="ps-2 font-medium text-primary underline underline-offset-4">Priya Raman</span>
        <Panel className="flex items-center gap-3 p-4">
          <Avatar name="Priya Raman" size={44} />
          <span>
            <b className="font-semibold">Priya Raman</b>
            <span className="block text-muted-foreground">Leads design at Neem Labs</span>
          </span>
        </Panel>
      </div>
    ),
  },
  tooltip: {
    width: 200,
    el: (
      <div className="grid justify-items-center gap-2">
        <span className="flex items-center gap-2 rounded-md bg-foreground px-3 py-1.5 text-sm font-medium text-background">
          Search <span className="opacity-70">Ctrl K</span>
        </span>
        <Button variant="outline" size="icon" aria-label="Search">
          <TbSearch />
        </Button>
      </div>
    ),
  },
  "dropdown-menu": {
    width: 240,
    el: (
      <div className="grid gap-1.5">
        <Button variant="outline" className="justify-self-start">
          Options
        </Button>
        {menu}
      </div>
    ),
  },
  "context-menu": {
    width: 340,
    el: (
      <div className="relative grid h-56 w-full place-items-center rounded-lg border border-dashed border-input">
        <div className="relative ms-10 mt-4">
          {menu}
          <Pointer className="-start-4 -top-4" />
        </div>
      </div>
    ),
  },

  alert: {
    width: 400,
    el: (
      <div className="grid w-full gap-3">
        <Alert tone="success" title="Domain connected" />
        <Alert tone="warning" title="Storage is almost full">
          1.2 GB left of 50 GB.
        </Alert>
      </div>
    ),
  },
  progress: { width: 340, el: <Loading /> },
  spinner: { width: 220 },
  skeleton: {
    width: 340,
    el: (
      <div className="flex w-full items-center gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="grid flex-1 gap-3">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    ),
  },
  empty: { width: 440 },

  "number-input": { width: 200, el: <NumberInput label="Guests" defaultValue={2} /> },
  "password-input": { width: 360 },
  "rating": { width: 300 },
  "mention-input": { width: 400 },
  "inline-edit": { width: 420 },
  "date-picker": { width: 320, el: <Calendar className="shadow-popup" /> },
  "time-picker": { width: 420 },
  "tool-call": { width: 520 },
  "approval-card": { width: 520 },
  "diff-viewer": { width: 620 },
  "terminal": { width: 520 },
  "model-picker": { width: 360 },
  "context-meter": { width: 420 },
  "voice-mode": { width: 380 },
  "artifact-panel": { width: 620 },
  "timeline": { width: 420 },
  "stat-card": { width: 560 },
  "activity-heatmap": { width: 745 },
  "event-calendar": { width: 720 },
  "image-comparison": { width: 420 },
  "comment-thread": { width: 440 },
  "stepper": { width: 520 },
  "tree-view": { width: 300 },
  "table-of-contents": { width: 560 },
  "dock": { width: 380 },
  "product-tour": { width: 440 },
  "notification-center": { width: 420 },
  "banner": { width: 520 },
  "upi-payment": { width: 380 },
  "rupee-input": { width: 340 },
  "rangoli-loader": { width: 340 },
  "festival-effects": { width: 440, el: <div className="relative h-60 w-full overflow-hidden rounded-lg bg-[#160d22]"><FestivalEffects festival="diwali" /></div> },

  "starfield": { width: 720 },
  "contour-lines": { width: 720 },
  "prompt-suggestions": { width: 620 },
  "response-compare": { width: 640 },
  "gantt-chart": { width: 640 },
  "org-chart": { width: 820 },
  "funnel-chart": { width: 460 },
  "gauge": { width: 280 },
  "donut-chart": { width: 520 },
  "radar-chart": { width: 420 },
  "treemap": { width: 520 },
  "uptime-bars": { width: 520 },
  "json-viewer": { width: 420 },
  "spreadsheet": { width: 520 },
  "pricing-table": { width: 760 },
  "audio-player": { width: 420 },
  "equation": { width: 440 },
  "function-plot": { width: 560 },
  "countdown": { width: 380 },
  "passcode-pad": { width: 300 },
  "knob": { width: 420 },
  "slide-button": { width: 360 },
  "hold-button": { width: 380 },
  "split-button": { width: 420 },
  "copy-button": { width: 360 },
  "image-cropper": { width: 520 },
  "query-builder": { width: 680 },
  "shortcut-recorder": { width: 320 },
  "variant-picker": { width: 320 },
  "transfer-list": { width: 600 },
  "cascader": { width: 340 },
  "wheel-picker": { width: 320 },
  "sortable-list": { width: 340 },
  "month-picker": { width: 300 },
  "availability-grid": { width: 520 },
  "card-stack": { width: 340 },
  "folder-card": { width: 440 },
  "swipe-actions": { width: 400 },
  "virtual-list": { width: 400 },
  "bottom-nav": { width: 300 },
  "speed-dial": { width: 340 },
  "radial-menu": { width: 260 },
  "confirm-popover": { width: 300 },
  "cookie-consent": { width: 440 },
  "progress-ring": { width: 380 },
  "upload-queue": { width: 380 },
  "language-picker": { width: 620 },
  "gst-breakdown": { width: 500 },
  "emi-calculator": { width: 640 },
  "cricket-scorecard": { width: 480 },
  "toran": { width: 520 },
  "split-flap": { width: 460 },
  "text-scramble": { width: 420 },
  "halftone-word": { width: 720 },
  "typewriter": { width: 460 },
  "scratch-card": { width: 380 },
  "spotlight-card": { width: 560 },
  "confetti": { width: 440 },
};
