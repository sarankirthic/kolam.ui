import { type ReactNode } from "react";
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

const demos: Record<string, ReactNode> = {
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
};

export default demos;
