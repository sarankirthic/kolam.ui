import { type ReactNode, useState } from "react";
import { TbBarbell, TbBattery1, TbBolt, TbMoon, TbMoodSmile, TbWalk } from "react-icons/tb";
import { AvailabilityGrid } from "@/components/ui/kolam/availability-grid";
import { type CalendarMark, CycleCalendar } from "@/components/ui/kolam/cycle-calendar";
import { TileGroup } from "@/components/ui/kolam/tile-group";
import { MonthPicker } from "@/components/ui/kolam/month-picker";
import { SortableList } from "@/components/ui/kolam/sortable-list";
import { WheelPicker } from "@/components/ui/kolam/wheel-picker";
import { Cascader } from "@/components/ui/kolam/cascader";
import { TransferList } from "@/components/ui/kolam/transfer-list";
import { DatePicker } from "@/components/ui/kolam/date-picker";
import { TimePicker } from "@/components/ui/kolam/time-picker";
import { Field } from "@/components/ui/kolam/form";
import { Calendar } from "@/components/ui/kolam/calendar";
import { ColorPalette } from "@/components/ui/kolam/color-palette";
import { ColorPicker } from "@/components/ui/kolam/color-picker";
import { Combobox } from "@/components/ui/kolam/combobox";
import { EmojiPicker } from "@/components/ui/kolam/emoji-picker";
import { FilterChips } from "@/components/ui/kolam/filter-chips";
import { LogoPicker } from "@/components/ui/kolam/logo-picker";
import { MultiSelect } from "@/components/ui/kolam/multi-select";
import { SeatMap } from "@/components/ui/kolam/seat-map";
import { Select } from "@/components/ui/kolam/select";
import { toast } from "@/components/ui/kolam/toast";
import { LOGOS, cities } from "./shared";

const hues = [
  ["Peacock", "#0b5d66"],
  ["Lagoon", "#0b7f8a"],
  ["Mist", "#dcebeb"],
  ["Turmeric", "#f4bd3a"],
  ["Kumkum", "#bd2f2a"],
  ["Ink", "#13252c"],
].map(([name, hex]) => ({ name, hex }));

function WheelDemo() {
  const [time, setTime] = useState(["7", "30", "am"]);
  return (
    <div className="grid w-full justify-items-center gap-4">
      <WheelPicker
        label="Alarm"
        value={time}
        onValueChange={setTime}
        columns={[
          { label: "Hour", options: Array.from({ length: 12 }, (_, i) => String(i + 1)) },
          { label: "Minute", options: Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0")) },
          { label: "Morning or evening", options: ["am", "pm"] },
        ]}
      />
      <p className="text-sm text-muted-foreground">
        Alarm at {time[0]}:{time[1]} {time[2]}
      </p>
    </div>
  );
}

const cycleMarks: Record<string, CalendarMark> = {};
for (let day = 1; day <= 31; day++) {
  const date = `2026-05-${String(day).padStart(2, "0")}`;
  if (day >= 2 && day <= 6) cycleMarks[date] = { kind: "solid", label: "marked", dot: day === 3 };
  if (day >= 12 && day <= 17) cycleMarks[date] = { kind: "diamond", color: "var(--chart-3)", label: "second kind" };
  if (day >= 29) cycleMarks[date] = { kind: "outline", label: "estimate" };
}

const demos: Record<string, ReactNode> = {
  "cycle-calendar": <CycleCalendar defaultValue="2026-05-14" max="2026-05-20" marks={cycleMarks} />,

  "tile-group": (
    <TileGroup
      className="max-w-sm"
      label="How was today?"
      multiple
      defaultValue={["calm", "walk"]}
      options={[
        { value: "calm", label: "Calm", icon: <TbMoodSmile /> },
        { value: "energy", label: "Energetic", icon: <TbBolt /> },
        { value: "tired", label: "Tired", icon: <TbBattery1 /> },
        { value: "slept", label: "Slept well", icon: <TbMoon /> },
        { value: "walk", label: "Walk", icon: <TbWalk /> },
        { value: "gym", label: "Gym", icon: <TbBarbell /> },
      ]}
    />
  ),

  select: (
    <div className="w-64">
      <Select label="City" options={cities} defaultValue="chennai" />
    </div>
  ),

  combobox: (
    <div className="w-72">
      <Combobox label="City" placeholder="Find a city" options={cities} onCreate={(t) => toast(`Added ${t}`)} />
    </div>
  ),

  "multi-select": (
    <div className="w-full max-w-md">
      <MultiSelect label="Cities" options={cities} defaultValue={["chennai", "kochi"]} />
    </div>
  ),

  "filter-chips": (
    <FilterChips
      defaultValue={{ status: ["due"] }}
      filters={[
        {
          id: "status",
          label: "Status",
          options: [
            { value: "paid", label: "Paid" },
            { value: "due", label: "Due" },
            { value: "late", label: "Late" },
          ],
        },
        {
          id: "team",
          label: "Region",
          options: [
            { value: "south", label: "South" },
            { value: "west", label: "West" },
          ],
        },
      ]}
    />
  ),

  calendar: (
    <div className="flex flex-wrap justify-center gap-4">
      <Calendar />
      <Calendar range={true} min={new Date()} />
    </div>
  ),

  "seat-map": (
    <SeatMap
      max={4}
      sections={[
        { name: "Balcony", price: 280, rows: ["oxxo_ooooo_oxoo", "oooo_xxooo_oooo"] },
        { name: "Stalls", price: 190, rows: ["ooxx_ooooo_oooo", "oooo_ooxxo_xxoo", "oooo_ooooo_oooo"] },
      ]}
    />
  ),

  "color-palette": <ColorPalette swatches={hues} />,

  "color-picker": <ColorPicker presets={hues.map((h) => h.hex)} />,

  "logo-picker": <LogoPicker label="Workspace logo" defaultValue="Tidal" logos={LOGOS} />,

  "emoji-picker": <EmojiPicker onPick={(e) => toast(`Picked ${e}`)} />,

  "date-picker": (
    <div className="grid w-full gap-5 sm:grid-cols-2">
      <Field name="due" label="Due date" required>
        {(props) => <DatePicker {...props} clearable />}
      </Field>
      <Field name="stay" label="Stay" hint="Today or later" required>
        {(props) => <DatePicker {...props} range min={new Date()} />}
      </Field>
    </div>
  ),

  "time-picker": (
    <div className="grid w-full max-w-md gap-5 sm:grid-cols-2">
      <Field name="start" label="Starts" hint="Try typing 930" required>
        {(props) => <TimePicker {...props} defaultValue="09:30" />}
      </Field>
      <Field name="slot" label="Delivery" hint="Between 10:00 and 18:00" required>
        {(props) => <TimePicker {...props} min="10:00" max="18:00" step={60} hour12={false} />}
      </Field>
    </div>
  ),

  "transfer-list": (
    <TransferList
      from="All columns"
      to="In the report"
      defaultValue={["client", "amount"]}
      items={[
        { value: "client", label: "Client" },
        { value: "amount", label: "Amount" },
        { value: "due", label: "Due date" },
        { value: "status", label: "Status" },
        { value: "owner", label: "Owner", hint: "Who looks after it" },
        { value: "region", label: "Region" },
        { value: "tax", label: "Tax", hint: "GST on the bill" },
        { value: "notes", label: "Notes" },
      ]}
    />
  ),

  cascader: (
    <div className="w-80">
      <Cascader
        label="Place"
        placeholder="Choose a place"
        defaultValue={["tn", "chennai"]}
        options={[
          {
            value: "tn",
            label: "Tamil Nadu",
            children: [
              { value: "chennai", label: "Chennai" },
              { value: "madurai", label: "Madurai" },
              { value: "coimbatore", label: "Coimbatore" },
            ],
          },
          {
            value: "kl",
            label: "Kerala",
            children: [
              {
                value: "ernakulam",
                label: "Ernakulam",
                children: [
                  { value: "kochi", label: "Kochi" },
                  { value: "aluva", label: "Aluva" },
                ],
              },
              { value: "kozhikode", label: "Kozhikode" },
            ],
          },
          { value: "online", label: "Online" },
        ]}
      />
    </div>
  ),

  "wheel-picker": <WheelDemo />,

  "sortable-list": (
    <SortableList
      className="max-w-sm"
      label="Morning"
      defaultItems={["Water the plants", "Draw the kolam", "Make coffee", "Read the paper", "Pack lunch"].map((label) => ({ id: label, label }))}
    />
  ),

  "month-picker": <MonthPicker label="Card expires" defaultValue="2027-05" min="2026-01" max="2036-12" />,

  "availability-grid": (
    <AvailabilityGrid
      className="max-w-xl"
      defaultValue={["Mon-10", "Mon-11", "Mon-12", "Tue-10", "Tue-11", "Tue-12", "Thu-14", "Thu-15", "Thu-16", "Fri-14", "Fri-15", "Fri-16"]}
    />
  ),
};

export default demos;
