import { type ReactNode, useState } from "react";
import { Switch } from "@/components/ui/kolam/switch";
import { Button } from "@/components/ui/kolam/button";
import { Toran } from "@/components/ui/kolam/toran";
import { CricketScorecard, type CricketInnings } from "@/components/ui/kolam/cricket-scorecard";
import { EmiCalculator } from "@/components/ui/kolam/emi-calculator";
import { GstBreakdown } from "@/components/ui/kolam/gst-breakdown";
import { LanguagePicker } from "@/components/ui/kolam/language-picker";
import { FestivalEffects, type Festival } from "@/components/ui/kolam/festival-effects";
import { RangoliLoader } from "@/components/ui/kolam/rangoli-loader";
import { RupeeInput } from "@/components/ui/kolam/rupee-input";
import { Slider } from "@/components/ui/kolam/slider";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { UpiPayment, type UpiStatus } from "@/components/ui/kolam/upi-payment";
import { cn } from "@/lib/utils";
import { Row } from "./shared";

function UpiPaymentDemo() {
  const [status, setStatus] = useState<UpiStatus>("waiting");
  const [ends, setEnds] = useState(() => Date.now() + 5 * 60_000);
  return (
    <div className="grid w-full justify-items-center gap-5">
      <UpiPayment
        upiId="neemlabs@example"
        payee="Neem Labs"
        note="Order 2041"
        reference="ORDER2041"
        amount={1249}
        status={status}
        expiresAt={ends}
        onRetry={() => {
          setStatus("waiting");
          setEnds(Date.now() + 5 * 60_000);
        }}
      />
      <ToggleGroup
        label="Status"
        value={[status]}
        onValueChange={(v) => v[0] && setStatus(v[0] as UpiStatus)}
        options={[
          { value: "waiting", label: "Waiting" },
          { value: "paid", label: "Paid" },
          { value: "failed", label: "Failed" },
        ]}
      />
    </div>
  );
}

const SKIES: Record<Festival, string> = {
  diwali: "bg-[#160d22]",
  holi: "bg-[#fdf8f1]",
  kites: "bg-linear-to-b from-[#7cc4ee] to-[#e3f3fb]",
};
function FestivalDemo() {
  const [festival, setFestival] = useState<Festival>("diwali");
  const [amount, setAmount] = useState(1);
  return (
    <div className="grid w-full gap-5">
      <div className={cn("relative grid h-80 place-items-center overflow-hidden rounded-xl", SKIES[festival])}>
        <p className={cn("text-3xl font-semibold tracking-tight", festival === "diwali" ? "text-white" : "text-[#1c1c1c]")}>
          {{ diwali: "Happy Diwali", holi: "Happy Holi", kites: "Happy Sankranti" }[festival]}
        </p>
        <FestivalEffects festival={festival} amount={amount} />
      </div>
      <div className="grid items-center gap-6 sm:grid-cols-2">
        <ToggleGroup
          label="Festival"
          value={[festival]}
          onValueChange={(v) => v[0] && setFestival(v[0] as Festival)}
          options={[
            { value: "diwali", label: "Lamps" },
            { value: "holi", label: "Powder" },
            { value: "kites", label: "Kites" },
          ]}
        />
        <Slider label="Amount" value={amount} onValueChange={setAmount} min={0.5} max={2} step={0.1} />
      </div>
    </div>
  );
}

function GstDemo() {
  const [interstate, setInterstate] = useState(false);
  return (
    <div className="grid w-full max-w-lg gap-5">
      <GstBreakdown
        interstate={interstate}
        lines={[
          { name: "Cotton shirt", price: 899, quantity: 2, rate: 5 },
          { name: "Desk lamp", price: 1450, rate: 18 },
        ]}
      />
      <Switch label="Buyer is in another state" checked={interstate} onCheckedChange={setInterstate} />
    </div>
  );
}

const CHENNAI: CricketInnings = { team: "Marina Mariners", runs: 164, wickets: 6, balls: 120, batters: [] };
const CHASE: CricketInnings = {
  team: "Garden City",
  runs: 141,
  wickets: 5,
  balls: 104,
  batters: [
    { name: "R. Kulkarni", runs: 58, balls: 39, fours: 6, sixes: 2, onStrike: true },
    { name: "S. Dsouza", runs: 21, balls: 14, fours: 1, sixes: 1 },
    { name: "A. Bhat", runs: 34, balls: 28, fours: 4, out: "caught at long on" },
  ],
};
function CricketDemo() {
  const [score, setScore] = useState(CHASE);
  const [balls, setBalls] = useState(["1", "4"]);
  const hit = (runs: number) => {
    // A new over starts after six balls. Runs all go to the first batter, to keep the sample simple.
    setBalls(score.balls % 6 === 0 ? [String(runs)] : [...balls, String(runs)]);
    setScore({
      ...score,
      runs: score.runs + runs,
      balls: score.balls + 1,
      batters: score.batters.map((b, i) =>
        i ? b : { ...b, runs: b.runs + runs, balls: b.balls + 1, fours: b.fours! + +(runs === 4), sixes: b.sixes! + +(runs === 6) },
      ),
    });
  };
  const over = score.runs > CHENNAI.runs || score.balls >= 120;
  return (
    <div className="grid w-full max-w-lg gap-5">
      <CricketScorecard live title="Sample match, Chennai" first={CHENNAI} second={score} thisOver={balls} />
      <Row className="justify-center">
        {[0, 1, 2, 4, 6].map((n) => (
          <Button key={n} variant="secondary" size="sm" disabled={over} onClick={() => hit(n)}>
            {n ? `Hit ${n}` : "Dot ball"}
          </Button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setScore(CHASE);
            setBalls(["1", "4"]);
          }}
        >
          Start again
        </Button>
      </Row>
    </div>
  );
}

function ToranDemo() {
  const [flowers, setFlowers] = useState<"marigold" | "jasmine" | "rose">("marigold");
  return (
    <div className="grid w-full justify-items-center gap-5">
      <div className="w-full overflow-hidden rounded-xl bg-card shadow-raised">
        <Toran flowers={flowers} />
        <p className="pt-3 pb-12 text-center text-2xl font-semibold tracking-tight">Welcome home</p>
      </div>
      <ToggleGroup
        label="Flowers"
        value={[flowers]}
        onValueChange={(v) => v[0] && setFlowers(v[0] as "marigold")}
        options={[
          { value: "marigold", label: "Marigold" },
          { value: "jasmine", label: "Jasmine" },
          { value: "rose", label: "Rose" },
        ]}
      />
    </div>
  );
}

const demos: Record<string, ReactNode> = {
  "upi-payment": <UpiPaymentDemo />,

  "rupee-input": <RupeeInput aria-label="Amount" defaultValue={1250000} className="max-w-sm" />,

  "rangoli-loader": (
    <Row className="justify-center gap-10">
      <RangoliLoader size={40} />
      <RangoliLoader size={88} />
      <RangoliLoader size={88} duration={6} className="text-(--chart-2)" />
    </Row>
  ),

  "festival-effects": <FestivalDemo />,

  "language-picker": <LanguagePicker defaultValue="ta" codes={["en", "hi", "ta", "te", "kn", "ml", "bn", "mr", "gu", "pa", "or", "ur"]} />,

  "gst-breakdown": <GstDemo />,

  "emi-calculator": <EmiCalculator title="Home loan" />,

  "cricket-scorecard": <CricketDemo />,

  toran: <ToranDemo />,
};

export default demos;
