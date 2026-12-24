import { type ReactNode, useRef, useState } from "react";
import { TbCreditCard, TbFileText, TbScissors, TbSearch, TbSettings, TbUserPlus } from "react-icons/tb";
import { AIEditor } from "@/components/ui/kolam/ai-editor";
import { Button } from "@/components/ui/kolam/button";
import { Carousel } from "@/components/ui/kolam/carousel";
import { ChatInput } from "@/components/ui/kolam/chat-input";
import { ColorPicker } from "@/components/ui/kolam/color-picker";
import { CommandMenu, type Command } from "@/components/ui/kolam/command-menu";
import { Conversation } from "@/components/ui/kolam/conversation";
import { HalftoneDots } from "@/components/ui/kolam/halftone-dots";
import { IdleSnow, type IdleSnowHandle } from "@/components/ui/kolam/idle-snow";
import { InputOTP } from "@/components/ui/kolam/input-otp";
import { Message } from "@/components/ui/kolam/message";
import { MORPH_ICONS, MorphingIcon } from "@/components/ui/kolam/morphing-icons";
import { NavigationMenu } from "@/components/ui/kolam/navigation-menu";
import { ParticleSphere } from "@/components/ui/kolam/particle-sphere";
import { Popover } from "@/components/ui/kolam/popover";
import { Slider } from "@/components/ui/kolam/slider";
import { StreamingText } from "@/components/ui/kolam/streaming-text";
import { Switch } from "@/components/ui/kolam/switch";
import { toast } from "@/components/ui/kolam/toast";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { Video } from "@/components/ui/kolam/video";
import demoVideo from "./demo.webm";
import AudioDemo from "./audio-demo";
import SoundDemo from "./sound-demo";
import { Row, SelectState, art } from "./shared";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function OtpDemo() {
  const [bad, setBad] = useState(false);
  return (
    <div className="grid gap-3">
      <InputOTP
        invalid={bad}
        onValueChange={() => setBad(false)}
        onComplete={(c) => {
          if (c === "123456") toast({ title: "Code accepted", tone: "success" });
          else setBad(true);
        }}
      />
      <p className="text-[13px] text-muted-foreground">
        {bad ? "That code is wrong. Try 123456." : "Try 123456, or anything else to see an error."}
      </p>
    </div>
  );
}

const REPLIES = [
  "Yes. Put the file in your components folder and import it. Nothing else is needed.",
  "The colors come from CSS variables, so changing --primary updates every component.",
  "Each component is one file. You can delete the ones you don't use.",
];

function ChatDemo() {
  const [log, setLog] = useState<{ from: "user" | "assistant"; text: string }[]>([
    { from: "user", text: "Can I use one component without the rest?" },
    { from: "assistant", text: REPLIES[0] },
  ]);
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid w-full gap-3 rounded-xl border border-border bg-card p-3">
      <Conversation className="h-72">
        {log.map((m, i) => (
          <Message
            key={i}
            from={m.from}
            name={m.from === "assistant" ? "Assistant" : undefined}
            copyText={m.from === "assistant" ? m.text : undefined}
          >
            <p>
              {m.from === "assistant" && i > 1 ? <StreamingText text={m.text} onDone={() => setBusy(false)} /> : m.text}
            </p>
          </Message>
        ))}
      </Conversation>
      <ChatInput
        busy={busy}
        onStop={() => setBusy(false)}
        models={[
          { value: "fast", label: "Fast" },
          { value: "deep", label: "Thorough" },
        ]}
        onSend={(t, f) => {
          setBusy(true);
          setLog((l) => [...l, { from: "user", text: t || f.map((x) => x.name).join(", ") }]);
          setTimeout(
            () => setLog((l) => [...l, { from: "assistant", text: REPLIES[Math.floor(l.length / 2) % 3] }]),
            500,
          );
        }}
      />
    </div>
  );
}

function MorphDemo() {
  const [i, setI] = useState(0);
  return (
    <Row>
      <button
        type="button"
        aria-label="Next shape"
        onClick={() => setI((i + 1) % MORPH_ICONS.length)}
        className="grid size-24 place-items-center rounded-xl bg-primary text-primary-foreground"
      >
        <MorphingIcon name={MORPH_ICONS[i]} size={52} />
      </button>
      <div className="flex max-w-xs flex-wrap gap-1">
        {MORPH_ICONS.map((n, k) => (
          <Button key={n} variant={k === i ? "secondary" : "ghost"} size="sm" onClick={() => setI(k)}>
            {n}
          </Button>
        ))}
      </div>
    </Row>
  );
}

const SPHERE_GLYPHS = [
  { value: "+", label: "+" },
  { value: "A", label: "A" },
  { value: "\u2665", label: "\u2665" },
  { value: "", label: "None" },
];
const SPHERE_COLORS = ["#54d18a", "#ff5a1f", "#3b82f6", "#e4489a", "#f2c94c"];

function ParticleSphereDemo() {
  const [glyph, setGlyph] = useState("+");
  const [ripple, setRipple] = useState(0.02);
  const [accent, setAccent] = useState(SPHERE_COLORS[0]);
  const [spin, setSpin] = useState(true);
  const [draggable, setDraggable] = useState(true);
  return (
    <div className="grid w-full justify-items-center gap-5">
      <div className="size-80">
        <ParticleSphere glyph={glyph} ripple={ripple} accent={accent} spin={spin ? 0.3 : 0} draggable={draggable} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <ToggleGroup label="Glyph" options={SPHERE_GLYPHS} value={[glyph]} onValueChange={(v) => setGlyph(v[0] ?? "")} />
        <Slider value={ripple} onValueChange={setRipple} min={0} max={0.08} step={0.005} label="Ripple" />
        <Popover
          label="Accent color"
          trigger={
            <button
              type="button"
              aria-label="Accent color"
              className="size-8 rounded-full border border-border"
              style={{ background: accent }}
            />
          }
        >
          <ColorPicker value={accent} onValueChange={setAccent} presets={SPHERE_COLORS} />
        </Popover>
        <Switch label="Spin" checked={spin} onCheckedChange={setSpin} />
        <Switch label="Draggable" checked={draggable} onCheckedChange={setDraggable} />
      </div>
    </div>
  );
}

function IdleSnowDemo() {
  const snow = useRef<IdleSnowHandle>(null);
  const [texture, setTexture] = useState<"smooth" | "dots">("smooth");
  const [always, setAlways] = useState(true);
  return (
    <div className="grid w-full max-w-md gap-6">
      <IdleSnow ref={snow} mode={always ? "on" : "auto"} idleAfter={5} fillTime={20} texture={texture} />
      <div data-snow className="rounded-xl border border-border bg-card p-5">
        <p className="font-medium">Gone for a while?</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Snow gathers on anything marked data-snow. Move the pointer across it to brush it away.
        </p>
      </div>
      <Row className="justify-center">
        <Button data-snow variant="secondary" onClick={() => snow.current?.fill()}>
          Fill
        </Button>
        <Button data-snow variant="secondary" onClick={() => snow.current?.clear()}>
          Clear
        </Button>
        <ToggleGroup
          label="Texture"
          options={[
            { value: "smooth", label: "Smooth" },
            { value: "dots", label: "Dots" },
          ]}
          value={[texture]}
          onValueChange={(v) => v[0] && setTexture(v[0] as typeof texture)}
        />
      </Row>
      <Switch label="Always snow, or wait for 5 idle seconds" checked={always} onCheckedChange={setAlways} />
    </div>
  );
}

const commands: Command[] = [
  {
    id: "new",
    label: "New document",
    group: "Create",
    icon: <TbFileText />,
    shortcut: ["mod", "N"],
    onRun: () => toast("New document"),
  },
  { id: "invite", label: "Invite someone", group: "Create", icon: <TbUserPlus />, onRun: () => toast("Invite") },
  { id: "set", label: "Open settings", group: "Go to", icon: <TbSettings />, onRun: () => toast("Settings") },
  {
    id: "bill",
    label: "View billing",
    group: "Go to",
    icon: <TbCreditCard />,
    keywords: "payment invoice",
    onRun: () => toast("Billing"),
  },
];

const demos: Record<string, ReactNode> = {
  "input-otp": <OtpDemo />,

  "navigation-menu": (
    <div className="min-h-80 w-[38rem] max-w-full">
      <NavigationMenu
        items={[
          {
            label: "Products",
            feature: <img src={art[0]} alt="" className="h-28 w-full rounded-md object-cover sm:h-full" />,
            links: [
              { label: "Editor", description: "Write and review together", href: "/components/ai-editor" },
              { label: "Tables", description: "Sort, group and edit data", href: "/components/table" },
              { label: "Agents", description: "Plans, traces and questions", href: "/components/trace-waterfall" },
              { label: "Forms", description: "Fields that check themselves", href: "/components/form" },
            ],
          },
          {
            label: "Resources",
            links: [
              { label: "Guides", description: "Start here", href: "/" },
              { label: "Changelog", description: "What changed lately", href: "/" },
            ],
          },
          { label: "Pricing", href: "/" },
        ]}
      />
    </div>
  ),

  video: (
    <SelectState init={["youtube"]}>
      {(v, set) => (
        <div className="grid w-full max-w-xl justify-items-center gap-4">
          {v[0] === "youtube" ? (
            <Video youtube="aqz-KE-bpKQ" title="Big Buck Bunny" />
          ) : (
            <Video src={demoVideo} title="A kolam being drawn" />
          )}
          <ToggleGroup
            label="Source"
            value={v}
            onValueChange={(next) => next.length && set(next)}
            options={[
              { value: "youtube", label: "YouTube" },
              { value: "file", label: "Your own file" },
            ]}
          />
          {v[0] === "youtube" && (
            <p className="text-center text-[13px] text-muted-foreground">
              Big Buck Bunny, © 2008{" "}
              <a
                href="https://peach.blender.org"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                Blender Foundation
              </a>
              ,{" "}
              <a
                href="https://creativecommons.org/licenses/by/3.0/"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                CC BY 3.0
              </a>
            </p>
          )}
        </div>
      )}
    </SelectState>
  ),

  carousel: (
    <Carousel
      label="Patterns"
      perView={1.6}
      slides={art.map((s, i) => (
        <img key={i} src={s} alt={`Pattern ${i + 1}`} className="aspect-4/3 w-full rounded-lg object-cover" />
      ))}
    />
  ),

  "ai-editor": (
    <AIEditor
      defaultValue={
        "The kolam is drawn before sunrise. It is a very very old practice that is still done today by many people in Tamil Nadu.\n\nSelect a sentence to see the actions."
      }
      actions={[
        { id: "short", label: "Shorten", icon: <TbScissors /> },
        { id: "upper", label: "Capitalize" },
        { id: "fail", label: "Fail on purpose" },
      ]}
      onTransform={async (t, a) => {
        await wait(700);
        if (a === "fail") throw 1;
        return a === "upper"
          ? t.toUpperCase()
          : t
              .split(/\s+/)
              .slice(0, Math.ceil(t.split(/\s+/).length * 0.6))
              .join(" ")
              .replace(/[,.]?$/, ".");
      }}
    />
  ),

  "morphing-icons": <MorphDemo />,

  "command-menu": (
    <CommandMenu
      hotkey={null}
      commands={commands}
      trigger={
        <Button variant="outline">
          <TbSearch />
          Search commands
        </Button>
      }
    />
  ),

  toast: (
    <Row>
      <Button variant="outline" onClick={() => toast({ title: "Changes saved", tone: "success" })}>
        Saved
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast({ title: "Could not connect", description: "Check your network, then try again.", tone: "error" })
        }
      >
        Failed
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast({ title: "Message archived", action: { label: "Undo", onClick: () => toast("Back in your inbox") } })
        }
      >
        With undo
      </Button>
    </Row>
  ),

  conversation: <ChatDemo />,

  "halftone-dots": (
    <div className="grid w-full gap-3 sm:grid-cols-2">
      <HalftoneDots className="h-56 bg-muted" />
      <HalftoneDots src={art[1]} gap={7} className="h-56 bg-muted" />
    </div>
  ),

  "particle-sphere": <ParticleSphereDemo />,

  "idle-snow": <IdleSnowDemo />,

  "audio-stream": <AudioDemo />,

  sound: <SoundDemo />,
};

export default demos;
