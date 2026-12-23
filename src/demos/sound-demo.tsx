import {
  SOUND_NAMES,
  SoundMeter,
  type SoundName,
  type SoundPack,
  playSound,
  setSoundPack,
  useSoundPack,
} from "@/components/ui/kolam/sound";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { useSoundChoice } from "@/layout/sound-setting";

/** When each sound plays, and what makes it in the desi set. */
const groups: { name: string; cues: [name: SoundName, use: string, desi: string][] }[] = [
  {
    name: "Presses",
    cues: [
      ["tap", "Buttons and links", "Tabla, a crisp na"],
      ["select", "Options, tabs and menu rows. Climbs with each row.", "Jal tarang water bowls"],
      ["destructive", "Buttons that delete", "One deep dhol hit"],
    ],
  },
  {
    name: "Switches",
    cues: [
      ["toggleOn", "Switched or ticked on", "Two rising tabla strokes"],
      ["toggleOff", "Switched or ticked off", "Tabla, then a falling ge"],
    ],
  },
  {
    name: "Panels",
    cues: [
      ["open", "A menu, dialog or section opens", "Sitar, bent up"],
      ["close", "It closes, or you press Esc", "Sitar, bent down"],
      ["swoosh", "A button finishes and closes a dialog", "Ghungroo ankle bells"],
    ],
  },
  {
    name: "Values",
    cues: [
      ["tick", "A slider moved with the keys", "Khartal wooden clap"],
      ["sliderTick", "A slider being dragged. Very quiet.", "One tiny bell"],
      ["key", "Each digit of a code. Climbs as you type.", "Santoor, in raga Hamsadhwani"],
    ],
  },
  {
    name: "Results",
    cues: [
      ["success", "It worked", "Santoor run with manjira"],
      ["error", "It failed", "Auto-rickshaw horn"],
      ["warning", "Look before you go on", "Bicycle bell, twice"],
    ],
  },
  {
    name: "Moments",
    cues: [
      ["copy", "Copied to the clipboard", "Khartal, two claps"],
      ["notification", "The theme changes", "Shehnai phrase"],
      ["chirp", "A field is cleared", "Bansuri flute"],
      ["command", "A command runs from the menu", "Tabla roll into dha"],
      ["blocked", "A disabled button is pressed", "Ghatam clay pot"],
      ["message", "A message arrives", "Manjira hand cymbals"],
      ["remove", "An item is taken away", "Tabla ge, sliding down"],
    ],
  },
];

export default function SoundDemo() {
  const pack = useSoundPack();
  const { choice, setChoice } = useSoundChoice();
  const pick = (next: SoundPack) => {
    setSoundPack(next);
    // Keeps the app's own sounds in step, unless they are off.
    if (choice !== "off") setChoice(next);
    playSound("success", { pack: next });
  };
  return (
    <div className="grid w-full max-w-2xl gap-8">
      <div className="grid justify-items-center gap-5">
        <SoundMeter className="max-w-md" />
        <ToggleGroup
          label="Sound set"
          value={[pack]}
          onValueChange={([next]) => next && pick(next as SoundPack)}
          options={[
            { value: "original", label: "Original" },
            { value: "desi", label: "Desi India" },
          ]}
        />
      </div>
      {groups.map((group) => (
        <section key={group.name} className="grid gap-3">
          <h3 className="text-sm font-medium">{group.name}</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {group.cues.map(([name, use, desi]) => (
              <button
                key={name}
                type="button"
                data-sound="none"
                data-cue={name}
                className="grid content-start gap-1 rounded-lg bg-card px-4 py-3 text-start shadow-raised transition-colors duration-150 hover:bg-accent"
                onClick={(e) =>
                  playSound(name, { step: name === "select" || name === "key" ? (e.detail || 1) - 1 : 8 })
                }
              >
                <span className="font-mono text-[13px]">{name}</span>
                <span className="text-[13px] leading-5 text-muted-foreground">{pack === "desi" ? desi : use}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      <p className="text-center text-[13px] text-muted-foreground">
        {SOUND_NAMES.length} sounds in each set, made in the browser with no audio files.
      </p>
    </div>
  );
}
