import { type ReactNode, useRef, useState } from "react";
import { TbConfetti, TbRefresh, TbShieldCheck, TbUsers } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Confetti, type ConfettiHandle } from "@/components/ui/kolam/confetti";
import { HalftoneWord } from "@/components/ui/kolam/halftone-word";
import { ScratchCard } from "@/components/ui/kolam/scratch-card";
import { SplitFlap } from "@/components/ui/kolam/split-flap";
import { SpotlightCard } from "@/components/ui/kolam/spotlight-card";
import { TextScramble } from "@/components/ui/kolam/text-scramble";
import { toast } from "@/components/ui/kolam/toast";
import { Typewriter } from "@/components/ui/kolam/typewriter";

const TRAINS = [
  ["07:40", "MADURAI", "4"],
  ["08:15", "KOCHI", "11"],
  ["08:55", "MYSURU", "2"],
  ["09:20", "PUDUCHERRY", "7"],
];
function SplitFlapDemo() {
  const [at, setAt] = useState(0);
  const rows = [TRAINS[at % 4], TRAINS[(at + 1) % 4]];
  return (
    <div className="grid w-full min-w-0 justify-items-center gap-6">
      <div className="grid max-w-full gap-2 overflow-x-auto rounded-xl bg-[#161616] p-5">
        {rows.map(([time, place, platform], i) => (
          <SplitFlap key={i} text={`${time} ${place.padEnd(10)} ${platform.padStart(2)}`} length={19} className="text-xl sm:text-2xl" />
        ))}
      </div>
      <Button variant="outline" size="sm" onClick={() => setAt(at + 1)}>
        Next departure
      </Button>
    </div>
  );
}

const LINES = ["Every dot has a line around it", "The line never lifts from the floor", "It ends where it started"];
function ScrambleDemo() {
  const [at, setAt] = useState(0);
  return (
    <div className="grid justify-items-center gap-6 text-center">
      <TextScramble onHover text={LINES[at]} className="text-2xl font-semibold tracking-tight" />
      <Button variant="outline" size="sm" onClick={() => setAt((at + 1) % LINES.length)}>
        Next line
      </Button>
    </div>
  );
}

function ScratchDemo() {
  const [round, setRound] = useState(0);
  return (
    <div className="grid w-full justify-items-center gap-5">
      <ScratchCard key={round}>
        <div>
          <p className="text-4xl font-semibold tracking-tight">₹150 off</p>
          <p className="mt-1 text-sm text-muted-foreground">Taken off your next order</p>
        </div>
      </ScratchCard>
      <Button variant="ghost" size="sm" onClick={() => setRound(round + 1)}>
        <TbRefresh />
        New card
      </Button>
    </div>
  );
}

function ConfettiDemo() {
  const paper = useRef<ConfettiHandle>(null);
  return (
    <div className="relative grid h-80 w-full place-items-center overflow-hidden rounded-xl bg-card shadow-raised">
      <div className="grid justify-items-center gap-4">
        <p className="text-xl font-semibold tracking-tight">Your first order is in</p>
        <Button onClick={() => paper.current?.fire({ y: 0.6 })}>
          <TbConfetti />
          Celebrate
        </Button>
      </div>
      <Confetti ref={paper} />
    </div>
  );
}

const demos: Record<string, ReactNode> = {
  "split-flap": <SplitFlapDemo />,

  "text-scramble": <ScrambleDemo />,

  "halftone-word": <HalftoneWord text="kolam" onBackToTop={() => toast("Back to the top")} />,

  typewriter: (
    <p className="min-h-20 text-center text-3xl font-semibold tracking-tight">
      A good place to <Typewriter className="text-(--chart-1)" phrases={["write things down", "plan a trip", "share a recipe", "start over"]} />
    </p>
  ),

  "scratch-card": <ScratchDemo />,

  "spotlight-card": (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <SpotlightCard>
        <TbShieldCheck className="text-2xl" />
        <h3 className="mt-4 font-semibold">Private from the start</h3>
        <p className="mt-1 text-sm text-muted-foreground">Only people you invite can open a project.</p>
      </SpotlightCard>
      <SpotlightCard color="var(--chart-2)">
        <TbUsers className="text-2xl" />
        <h3 className="mt-4 font-semibold">Made for two or twenty</h3>
        <p className="mt-1 text-sm text-muted-foreground">Add people as you need them, and remove them any time.</p>
      </SpotlightCard>
    </div>
  ),

  confetti: <ConfettiDemo />,
};

export default demos;
