import { type ReactNode, useState, useRef, useEffect } from "react";
import { TbBold, TbColumns3, TbItalic, TbLink, TbList, TbPlus, TbArrowForwardUp, TbSearch, TbUnderline, TbArrowBackUp, TbDeviceFloppy, TbDownload, TbSend, TbClock, TbFileText, TbTrash } from "react-icons/tb";
import { VariantPicker } from "@/components/ui/kolam/variant-picker";
import { ShortcutRecorder } from "@/components/ui/kolam/shortcut-recorder";
import { QueryBuilder, matchesQuery, type Query, type QueryField } from "@/components/ui/kolam/query-builder";
import { ImageCropper, type ImageCropperHandle } from "@/components/ui/kolam/image-cropper";
import { CopyButton } from "@/components/ui/kolam/copy-button";
import { SplitButton } from "@/components/ui/kolam/split-button";
import { HoldButton } from "@/components/ui/kolam/hold-button";
import { SlideButton } from "@/components/ui/kolam/slide-button";
import { Knob } from "@/components/ui/kolam/knob";
import { PasscodePad } from "@/components/ui/kolam/passcode-pad";
import { NumberInput } from "@/components/ui/kolam/number-input";
import { PasswordInput } from "@/components/ui/kolam/password-input";
import { Rating } from "@/components/ui/kolam/rating";
import { MentionInput } from "@/components/ui/kolam/mention-input";
import { InlineEdit } from "@/components/ui/kolam/inline-edit";
import { Avatar } from "@/components/ui/kolam/avatar";
import { Button } from "@/components/ui/kolam/button";
import { Checkbox } from "@/components/ui/kolam/checkbox";
import { Field, Form } from "@/components/ui/kolam/form";
import { Input } from "@/components/ui/kolam/input";
import { InputDissolve } from "@/components/ui/kolam/input-dissolve";
import { MagneticDropzone } from "@/components/ui/kolam/magnetic-dropzone";
import { PhoneInput } from "@/components/ui/kolam/phone-input";
import { PillButton } from "@/components/ui/kolam/pill-button";
import { RadioGroup } from "@/components/ui/kolam/radio-group";
import { Select } from "@/components/ui/kolam/select";
import { SignaturePad } from "@/components/ui/kolam/signature-pad";
import { Slider } from "@/components/ui/kolam/slider";
import { Switch } from "@/components/ui/kolam/switch";
import { TagInput } from "@/components/ui/kolam/tag-input";
import { Textarea } from "@/components/ui/kolam/textarea";
import { toast } from "@/components/ui/kolam/toast";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { Toolbar, ToolbarSeparator } from "@/components/ui/kolam/toolbar";
import { Row, cities, rupees, art } from "./shared";

const PEOPLE = ["Priya Raman", "Dev Pillai", "Asha Menon", "Karthik Iyer"].map((name) => ({
  value: name.split(" ")[0].toLowerCase(),
  label: name,
  icon: <Avatar name={name} size={22} />,
}));
const COMMANDS = [
  { value: "remind", label: "Remind me", hint: "Later today" },
  { value: "assign", label: "Assign this", hint: "To a person" },
  { value: "close", label: "Close this" },
];

function RatingDemo() {
  const [stars, setStars] = useState(3.5);
  return (
    <div className="grid justify-items-center gap-6">
      <Rating half label="Your rating" size={34} value={stars} onValueChange={setStars} />
      <Row className="text-sm text-muted-foreground">
        <Rating readOnly label="Average rating" value={4.3} size={16} />
        4.3 from 128 reviews
      </Row>
    </div>
  );
}

const later = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

function PasscodeDemo() {
  const [round, setRound] = useState(0);
  return (
    <div className="grid justify-items-center gap-5">
      <PasscodePad
        key={round}
        onComplete={async (code) => {
          await later(500);
          return code === "1234";
        }}
      />
      <Button variant="ghost" size="sm" onClick={() => setRound(round + 1)}>
        Start again
      </Button>
      <p className="text-[13px] text-muted-foreground">Try 1234, or anything else to see an error.</p>
    </div>
  );
}

function SlideDemo() {
  const [round, setRound] = useState(0);
  const tries = useRef(0);
  return (
    <div className="grid w-full max-w-sm justify-items-center gap-5">
      <SlideButton key={round} done="Paid ₹1,249" onConfirm={() => later(1200)}>
        Slide to pay ₹1,249
      </SlideButton>
      <SlideButton
        key={`b${round}`}
        done="Sent"
        onConfirm={async () => {
          await later(800);
          if (tries.current++ % 2 === 0) {
            toast({ title: "No connection. Slide again.", tone: "error" });
            throw new Error("offline");
          }
        }}
      >
        Slide to send, fails once
      </SlideButton>
      <Button variant="ghost" size="sm" onClick={() => setRound(round + 1)}>
        Start again
      </Button>
    </div>
  );
}

function CropDemo() {
  const cropper = useRef<ImageCropperHandle>(null);
  const [result, setResult] = useState("");
  useEffect(() => () => URL.revokeObjectURL(result), [result]);
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-10">
      <ImageCropper ref={cropper} round src={art[4]} alt="Profile photo" className="max-w-64" />
      <div className="grid w-40 justify-items-center gap-4">
        {result ? (
          <img src={result} alt="Your crop" className="size-28 animate-pop rounded-full" />
        ) : (
          <span className="size-28 rounded-full border-2 border-dashed border-input" />
        )}
        <Button
          size="sm"
          onClick={async () => {
            const file = await cropper.current?.crop(256);
            if (file) setResult(URL.createObjectURL(file));
          }}
        >
          Use this crop
        </Button>
      </div>
    </div>
  );
}

const ORDERS = [
  { id: "2041", client: "Marina Freight", amount: 84000, status: "paid", due: "2026-02-10" },
  { id: "2042", client: "Neem Labs", amount: 12650, status: "due", due: "2026-03-18" },
  { id: "2043", client: "Tidal", amount: 39900, status: "late", due: "2026-01-30" },
  { id: "2044", client: "Gridwork", amount: 210000, status: "paid", due: "2026-03-02" },
  { id: "2045", client: "Halfmoon", amount: 57250, status: "due", due: "2026-04-05" },
];
const ORDER_FIELDS: QueryField[] = [
  { id: "client", label: "Client", type: "text" },
  { id: "amount", label: "Amount", type: "number" },
  { id: "due", label: "Due date", type: "date" },
  {
    id: "status",
    label: "Status",
    type: "choice",
    options: [
      { value: "paid", label: "Paid" },
      { value: "due", label: "Due" },
      { value: "late", label: "Late" },
    ],
  },
];
function QueryDemo() {
  const [query, setQuery] = useState<Query>({
    match: "all",
    rules: [
      { id: "a", field: "amount", op: "more", value: "20000" },
      { id: "b", field: "status", op: "is-not", value: "paid" },
    ],
  });
  const found = ORDERS.filter((o) => matchesQuery(o, query, ORDER_FIELDS));
  return (
    <div className="grid w-full gap-4 text-sm">
      <QueryBuilder fields={ORDER_FIELDS} value={query} onValueChange={setQuery} />
      <ul className="grid gap-1 px-4">
        {found.map((o) => (
          <li key={o.id} className="flex animate-fade justify-between gap-4 py-1">
            <span>{o.client}</span>
            <span className="text-muted-foreground tabular-nums">{rupees(o.amount)}</span>
          </li>
        ))}
        {!found.length && <li className="py-1 text-muted-foreground">No orders match</li>}
      </ul>
    </div>
  );
}

const demos: Record<string, ReactNode> = {
  form: (
    <Form
      className="w-full max-w-md"
      validate={(v) => {
        const e: Record<string, string> = {};
        if (!String(v.name).trim()) e.name = "Enter your name";
        if (!/^\S+@\S+\.\S+$/.test(String(v.email))) e.email = "Enter an email like name@example.com";
        if (!v.city) e.city = "Choose a city";
        return e;
      }}
      onSubmit={(v) => toast({ title: "Account created", description: String(v.email), tone: "success" })}
    >
      <Field name="name" label="Name" required>
        {(p) => <Input {...p} autoComplete="name" />}
      </Field>
      <Field name="email" label="Email" hint="Used only for sign-in" required>
        {(p) => <Input {...p} type="email" autoComplete="email" />}
      </Field>
      <Field name="city" label="City" required>
        {(p) => <Select {...p} options={cities} placeholder="Choose a city" />}
      </Field>
      <Field name="about" label="About you">
        {(p) => <Textarea {...p} />}
      </Field>
      <Button type="submit" className="justify-self-start">
        Create account
      </Button>
    </Form>
  ),

  input: (
    <div className="grid w-full max-w-sm gap-3">
      <Input aria-label="Name" placeholder="Name" />
      <Input aria-label="Search" placeholder="Search" start={<TbSearch />} />
      <Input aria-label="Amount" defaultValue="twelve" aria-invalid />
      <Input aria-label="Locked" placeholder="Not available" disabled />
    </div>
  ),

  "phone-input": (
    <div className="w-full max-w-sm">
      <PhoneInput aria-label="Phone number" />
    </div>
  ),

  "input-dissolve": (
    <InputDissolve label="Quick note" placeholder="Type something, then press Enter" className="max-w-md" />
  ),

  textarea: <Textarea aria-label="Notes" placeholder="Write a few lines" className="max-w-md" />,

  "tag-input": <TagInput label="Topics" defaultValue={["design", "react"]} className="max-w-md" />,

  "signature-pad": <SignaturePad className="max-w-md" />,

  button: (
    <div className="grid gap-4">
      <Row>
        <Button>Publish</Button>
        <Button variant="secondary">Preview</Button>
        <Button variant="outline">Edit</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="destructive">Delete</Button>
        <Button variant="link">Learn more</Button>
      </Row>
      <Row>
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" aria-label="Add">
          <TbPlus />
        </Button>
        <Button loading>Saving</Button>
        <Button disabled>Disabled</Button>
      </Row>
    </div>
  ),

  "pill-button": (
    <div className="grid w-full gap-4 text-center">
      <div className="flex flex-wrap justify-center gap-6 rounded-xl bg-linear-to-r from-[#2a9a5c] to-[#1d5a9c] px-6 py-12">
        <PillButton variant="solid">Talk to our team</PillButton>
        <PillButton variant="fade" arrow>
          See what we deliver
        </PillButton>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl bg-[#f7f9fb] px-6 py-12">
        <PillButton arrow>Register interest</PillButton>
        <PillButton size="sm">Schedule a demo</PillButton>
      </div>
    </div>
  ),

  "toggle-group": (
    <Row>
      <ToggleGroup
        label="View"
        defaultValue={["list"]}
        options={[
          { value: "list", label: "List", icon: <TbList /> },
          { value: "board", label: "Board", icon: <TbColumns3 /> },
        ]}
      />
      <ToggleGroup
        label="Text style"
        multiple
        iconOnly
        defaultValue={["b"]}
        options={[
          { value: "b", label: "Bold", icon: <TbBold /> },
          { value: "i", label: "Italic", icon: <TbItalic /> },
          { value: "u", label: "Underline", icon: <TbUnderline /> },
        ]}
      />
    </Row>
  ),

  toolbar: (
    <Toolbar label="Editing">
      <Button variant="ghost" size="icon-sm" aria-label="Undo">
        <TbArrowBackUp />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Redo">
        <TbArrowForwardUp />
      </Button>
      <ToolbarSeparator />
      <Button variant="ghost" size="icon-sm" aria-label="Bold">
        <TbBold />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Link">
        <TbLink />
      </Button>
      <ToolbarSeparator />
      <Button size="sm">Share</Button>
    </Toolbar>
  ),

  checkbox: (
    <div className="grid gap-3">
      <Checkbox label="Send a weekly summary" description="Every Monday at 9" defaultChecked />
      <Checkbox label="Some projects" indeterminate />
      <Checkbox label="Not on your plan" disabled />
    </div>
  ),

  "radio-group": (
    <div className="grid w-full gap-8 sm:grid-cols-2">
      <RadioGroup
        label="Reminder"
        defaultValue="day"
        options={[
          { value: "hour", label: "An hour before" },
          { value: "day", label: "A day before" },
          { value: "none", label: "Never" },
        ]}
      />
      <RadioGroup
        cards
        label="Plan"
        defaultValue="solo"
        options={[
          { value: "solo", label: "Solo", description: "One person, five projects" },
          { value: "team", label: "Team", description: "Up to ten people" },
        ]}
      />
    </div>
  ),

  switch: (
    <Row className="gap-6">
      <Switch label="Airplane mode" />
      <Switch label="Wi-Fi" defaultChecked />
      <Switch label="Locked" disabled />
    </Row>
  ),

  slider: (
    <div className="grid w-full max-w-sm gap-6">
      <Slider label="Volume" defaultValue={40} format={(n) => `${n}%`} />
      <Slider label="Price" defaultValue={[800, 3200]} min={0} max={5000} step={100} format={(n) => rupees(n)} />
    </div>
  ),

  "magnetic-dropzone": <MagneticDropzone hint="Images and PDFs" accept="image/*,.pdf" className="max-w-md" />,

  "number-input": (
    <Row className="gap-6">
      <NumberInput label="Guests" defaultValue={2} min={1} max={12} />
      <NumberInput label="Weight in kilograms" defaultValue={1.5} min={0} step={0.1} />
      <NumberInput label="Not available" disabled />
    </Row>
  ),

  "password-input": (
    <div className="w-full max-w-sm">
      <PasswordInput meter aria-label="New password" placeholder="New password" />
    </div>
  ),

  rating: <RatingDemo />,

  "mention-input": (
    <MentionInput
      label="Comment"
      placeholder="Type @ for people or / for commands"
      triggers={{ "@": PEOPLE, "/": COMMANDS }}
      className="max-w-md"
    />
  ),

  "inline-edit": (
    <div className="grid w-full max-w-md gap-1 pe-6">
      <InlineEdit label="project name" defaultValue="Harbour website" className="text-2xl font-semibold tracking-tight" />
      <InlineEdit label="description" placeholder="Add a description" allowEmpty className="text-sm" />
    </div>
  ),

  "passcode-pad": <PasscodeDemo />,

  knob: (
    <Row className="justify-center gap-10">
      <Knob label="Volume" defaultValue={64} format={(n) => `${n}%`} />
      <Knob label="Pan" min={-50} max={50} defaultValue={0} format={(n) => (n ? `${Math.abs(n)}${n < 0 ? "L" : "R"}` : "Middle")} />
      <Knob label="Warmth" min={2000} max={6500} step={100} defaultValue={3200} format={(n) => `${n}K`} size={96} />
    </Row>
  ),

  "slide-button": <SlideDemo />,

  "hold-button": (
    <Row className="justify-center">
      <HoldButton onConfirm={() => toast({ title: "Project deleted" })}>
        <TbTrash />
        Delete project
      </HoldButton>
      <HoldButton tone="primary" duration={800} hint="Almost there" onConfirm={() => toast({ title: "Order placed", tone: "success" })}>
        Place order
      </HoldButton>
    </Row>
  ),

  "split-button": (
    <Row className="justify-center">
      <SplitButton
        actions={[
          { id: "send", label: "Send now", icon: <TbSend />, onSelect: () => toast("Sent") },
          { id: "later", label: "Send tomorrow at 9", icon: <TbClock />, onSelect: () => toast("Set for tomorrow at 9") },
          { id: "draft", label: "Save as a draft", icon: <TbFileText />, onSelect: () => toast("Saved as a draft") },
        ]}
      />
      <SplitButton
        variant="outline"
        actions={[
          { id: "pdf", label: "Download PDF", icon: <TbDownload />, onSelect: () => toast("Downloading the PDF") },
          { id: "csv", label: "Download CSV", icon: <TbDeviceFloppy />, onSelect: () => toast("Downloading the CSV") },
        ]}
      />
    </Row>
  ),

  "copy-button": (
    <div className="grid w-full max-w-sm justify-items-center gap-5">
      <CopyButton show text="https://example.com/invite/k7f2q" label="Copy the invite link" />
      <Row>
        <CopyButton text="npm install">Copy command</CopyButton>
        <CopyButton text="ORDER2041" label="Copy the order number" />
      </Row>
    </div>
  ),

  "image-cropper": <CropDemo />,

  "query-builder": <QueryDemo />,

  "shortcut-recorder": (
    <div className="grid w-full max-w-xs gap-2">
      <ShortcutRecorder
        label="Open search"
        defaultValue={["Ctrl", "Shift", "F"]}
        taken={[{ keys: ["Ctrl", "Shift", "S"], name: "Save a copy" }]}
      />
      <ShortcutRecorder label="New note" />
    </div>
  ),

  "variant-picker": (
    <VariantPicker
      className="max-w-sm"
      defaultValue={{ color: "indigo", size: "M" }}
      available={(c) => !(c.color === "clay" && c.size === "L") && !(c.color === "leaf" && c.size === "S")}
      options={[
        {
          id: "color",
          label: "Color",
          values: [
            { value: "indigo", label: "Indigo", color: "#3b4a8c" },
            { value: "clay", label: "Clay", color: "#b8593a" },
            { value: "leaf", label: "Leaf", color: "#4d7a4a" },
          ],
        },
        { id: "size", label: "Size", values: ["S", "M", "L", "XL"].map((s) => ({ value: s, label: s })) },
      ]}
    />
  ),
};

export default demos;
