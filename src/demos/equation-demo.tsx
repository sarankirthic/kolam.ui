import { useState } from "react";
import { Equation } from "@/components/ui/kolam/equation";

const first = [
  { label: "Melody", color: "var(--chart-4)", text: "M_h,k + 5e^(-30u) + 0.3 sin(12 pi x)" },
  { label: "Swell", color: "var(--chart-8)", text: "50 ((x - 28) / 4)^3 - 12" },
  { label: "Noise", color: "var(--chart-2)", text: "40 + 14 sin(5000 sin(97x))" },
  { label: "Distance", color: "var(--chart-1)", text: "sqrt(x^2 + u^2)" },
];

export default function EquationDemo() {
  const [lines, setLines] = useState(first);
  return (
    <div className="grid w-full max-w-md gap-2">
      {lines.map((line, i) => (
        <Equation
          key={line.label}
          lead="y"
          label={line.label}
          color={line.color}
          value={line.text}
          onValueChange={(text) => setLines(lines.map((l, j) => (j === i ? { ...l, text } : l)))}
        />
      ))}
    </div>
  );
}
