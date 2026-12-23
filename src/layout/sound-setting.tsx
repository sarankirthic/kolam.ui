import { createContext, type ReactNode, useContext, useEffect } from "react";
import { TbVolume, TbVolumeOff } from "react-icons/tb";
import { DropdownMenu } from "@/components/ui/kolam/dropdown-menu";
import { InterfaceSounds, playSound, setSoundPack, type SoundPack } from "@/components/ui/kolam/sound";
import { useSaved } from "./sidebar";

type Choice = SoundPack | "off";
const SoundContext = createContext<{ choice: Choice; setChoice: (c: Choice) => void }>({
  choice: "original",
  setChoice: () => {},
});

export function SoundProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useSaved<Choice>("sound-pack", "original");
  useEffect(() => {
    if (choice !== "off") setSoundPack(choice);
  }, [choice]);
  return (
    <SoundContext.Provider value={{ choice, setChoice }}>
      <InterfaceSounds on={choice !== "off"} />
      {children}
    </SoundContext.Provider>
  );
}
export const useSoundChoice = () => useContext(SoundContext);

const options: { value: Choice; label: string }[] = [
  { value: "original", label: "Original" },
  { value: "desi", label: "Desi India" },
  { value: "off", label: "Off" },
];

/** Turns interface sounds off, or picks the set to use. */
export function SoundMenu() {
  const { choice, setChoice } = useSoundChoice();
  return (
    <DropdownMenu
      items={[
        { type: "label", label: "Interface sounds" },
        ...options.map(({ value, label }) => ({
          label,
          checked: value === choice,
          onSelect: () => {
            setChoice(value);
            if (value !== "off") playSound("success", { pack: value, volume: 0.7 });
          },
        })),
      ]}
      trigger={
        <button
          type="button"
          aria-label="Interface sounds"
          className="grid size-7 shrink-0 place-items-center rounded-sm text-base text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
        >
          {choice === "off" ? <TbVolumeOff /> : <TbVolume />}
        </button>
      }
    />
  );
}
