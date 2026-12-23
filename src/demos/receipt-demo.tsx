import { useState } from "react";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { type Track, TrackReceipt } from "@/components/ui/kolam/track-receipt";

/* Invented songs and artists. */
const t = (title: string, artist: string, seconds: number): Track => ({ title, artist, seconds });
export const lists: Record<string, Track[]> = {
  "Last month": [
    t("Marina at Midnight", "The Filter Kaapi Club", 214),
    t("Window Seat", "Neem and Salt", 187),
    t("Monsoon Radio", "Kavya Dreams", 243),
    t("Slow Train South", "Paper Boats", 268),
    t("Signal Lost", "Halfmoon", 172),
    t("Jasmine", "Temple Street Trio", 231),
    t("Low Battery", "Tidal Theory", 159),
    t("Second Floor", "Neem and Salt", 205),
  ],
  "Last 6 months": [
    t("Monsoon Radio", "Kavya Dreams", 243),
    t("Copper Sky", "Halfmoon", 226),
    t("Marina at Midnight", "The Filter Kaapi Club", 214),
    t("Leave the Light", "Paper Boats", 251),
    t("Old Number", "Tidal Theory", 198),
    t("Dosa Drive", "The Filter Kaapi Club", 177),
    t("Window Seat", "Neem and Salt", 187),
    t("Tin Roof", "Temple Street Trio", 264),
  ],
  "All time": [
    t("Leave the Light", "Paper Boats", 251),
    t("First Bus", "Halfmoon", 209),
    t("Monsoon Radio", "Kavya Dreams", 243),
    t("Salt Air", "Neem and Salt", 236),
    t("Ten Past Four", "Tidal Theory", 191),
    t("Copper Sky", "Halfmoon", 226),
    t("Slow Train South", "Paper Boats", 268),
    t("Festival Lights", "Temple Street Trio", 222),
  ],
};

export function ReceiptDemo() {
  const [period, setPeriod] = useState("Last month");
  return (
    <div className="grid justify-items-center gap-6">
      <ToggleGroup
        label="Period"
        value={[period]}
        onValueChange={([next]) => next && setPeriod(next)}
        options={Object.keys(lists).map((p) => ({ value: p, label: p }))}
      />
      <TrackReceipt tracks={lists[period]} period={period} name="Asha Raman" download="top-tracks" />
    </div>
  );
}
