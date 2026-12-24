import { type ReactNode } from "react";
import {
  TbBold,
  TbColumns3,
  TbItalic,
  TbLink,
  TbList,
  TbPlus,
  TbArrowForwardUp,
  TbSearch,
  TbUnderline,
  TbArrowBackUp,
} from "react-icons/tb";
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
import { Row, cities, rupees } from "./shared";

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
};

export default demos;
