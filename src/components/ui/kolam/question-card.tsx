"use client";
import { useState } from "react";
import { TbCheck } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Card } from "@/components/ui/kolam/card";
import { Input } from "@/components/ui/kolam/input";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type AgentQuestion = {
  id: string;
  question: string;
  options: { value: string; label: string; description?: string }[];
  multiple?: boolean;
  allowOther?: boolean;
};
/** An agent asks one thing at a time. Answers can be changed before sending. */
export function QuestionCard({
  questions,
  onSubmit,
  className,
}: {
  questions: AgentQuestion[];
  onSubmit?: (a: Record<string, string[]>) => void;
  className?: string;
}) {
  const [step, setStep] = useState(0);
  const [way, setWay] = useState("");
  const go = (n: number) => {
    setWay(n > step ? "animate-next" : "animate-prev");
    setStep(n);
  };
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [other, setOther] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const q = questions[step];
  const final = (id: string) => [...(answers[id] ?? []), ...(other[id]?.trim() ? [other[id].trim()] : [])];
  if (sent)
    return (
      <Card title="Answers sent" className={className}>
        <dl className="stagger grid gap-3 text-sm">
          {questions.map((x) => (
            <div key={x.id}>
              <dt className="text-muted-foreground">{x.question}</dt>
              <dd className="font-medium">
                {final(x.id)
                  .map((v) => x.options.find((o) => o.value === v)?.label ?? v)
                  .join(", ") || "Skipped"}
              </dd>
            </div>
          ))}
        </dl>
      </Card>
    );
  const last = step === questions.length - 1,
    on = answers[q.id] ?? [];
  const pick = (v: string) => {
    if (!q.multiple) setOther({ ...other, [q.id]: "" });
    setAnswers({ ...answers, [q.id]: q.multiple ? (on.includes(v) ? on.filter((x) => x !== v) : [...on, v]) : [v] });
  };
  return (
    <Card
      title={
        <span key={q.id} className={cn("inline-block", way)}>
          {q.question}
        </span>
      }
      description={q.multiple ? "Pick any that apply" : undefined}
      className={className}
      action={
        questions.length > 1 && (
          <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">
            <Roll>{step + 1}</Roll> of {questions.length}
          </span>
        )
      }
      footer={
        <>
          {step > 0 && (
            <Button variant="ghost" className="me-auto" onClick={() => go(step - 1)}>
              Back
            </Button>
          )}
          <Button
            disabled={!final(q.id).length}
            onClick={() => {
              if (!last) go(step + 1);
              else {
                setSent(true);
                onSubmit?.(Object.fromEntries(questions.map((x) => [x.id, final(x.id)])));
              }
            }}
          >
            {last ? "Send answers" : "Next"}
          </Button>
        </>
      }
    >
      <div
        key={q.id}
        role={q.multiple ? "group" : "radiogroup"}
        aria-label={q.question}
        className={cn("stagger grid gap-2", way)}
      >
        {q.options.map((o) => (
          <button
            key={o.value}
            type="button"
            role={q.multiple ? "checkbox" : "radio"}
            aria-checked={on.includes(o.value)}
            onClick={() => pick(o.value)}
            className={cn(
              "flex items-center gap-3 rounded-lg p-3.5 text-start text-sm transition-[background-color,box-shadow,scale] duration-200 ease-spring active:scale-98",
              on.includes(o.value)
                ? "bg-secondary shadow-[inset_0_0_0_1.5px_var(--primary)]"
                : "bg-field hover:bg-accent",
            )}
          >
            <span className="flex-1">
              <span className="font-medium">{o.label}</span>
              {o.description && <span className="block text-[13px] text-muted-foreground">{o.description}</span>}
            </span>
            {on.includes(o.value) && <TbCheck className="animate-pop text-primary" />}
          </button>
        ))}
        {q.allowOther && (
          <Input
            aria-label="Another answer"
            placeholder="Something else"
            value={other[q.id] ?? ""}
            onChange={(e) => {
              setOther({ ...other, [q.id]: e.target.value });
              if (!q.multiple) setAnswers({ ...answers, [q.id]: [] });
            }}
          />
        )}
      </div>
    </Card>
  );
}
