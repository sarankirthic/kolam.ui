"use client";
import { type ReactNode, useState } from "react";
import { TbAlertTriangle, TbShieldQuestion } from "react-icons/tb";
import { Badge } from "@/components/ui/kolam/badge";
import { Button } from "@/components/ui/kolam/button";
import { Card } from "@/components/ui/kolam/card";
import { CodeLines } from "@/components/ui/kolam/code-block";
import { cn } from "@/lib/utils";

export type ApprovalAnswer = "once" | "always" | "deny";
const said: Record<ApprovalAnswer, string> = { once: "Allowed once", always: "Always allowed", deny: "Denied" };

/** Stops an agent before it acts, and asks. The answer is final once given. */
export function ApprovalCard({
  title,
  reason,
  detail,
  facts = [],
  risk = "normal",
  allowAlways,
  answer,
  onAnswer,
  className,
}: {
  /** What the agent wants to do, such as "Send an email to 240 customers". */
  title: string;
  reason?: string;
  /** The exact command or text, shown word for word. */
  detail?: string;
  facts?: { label: string; value: ReactNode }[];
  /** "high" adds a warning and hides the always option. */
  risk?: "normal" | "high";
  /** What "always" covers, such as "npm test in this project". Leave it out to hide that button. */
  allowAlways?: string;
  /** Set this to control the answer yourself. */
  answer?: ApprovalAnswer | null;
  onAnswer?: (a: ApprovalAnswer) => void;
  className?: string;
}) {
  const [inner, setInner] = useState<ApprovalAnswer | null>(null);
  const given = answer === undefined ? inner : answer;
  const high = risk === "high";
  const say = (a: ApprovalAnswer) => {
    setInner(a);
    onAnswer?.(a);
  };
  return (
    <Card
      aria-label={`Permission needed: ${title}`}
      className={className}
      title={
        <span className="flex items-center gap-2">
          {high ? (
            <TbAlertTriangle aria-hidden className="shrink-0 text-lg text-warning" />
          ) : (
            <TbShieldQuestion aria-hidden className="shrink-0 text-lg text-muted-foreground" />
          )}
          {title}
        </span>
      }
      description={reason}
      action={
        given && (
          <span role="status" className="animate-pop">
            <Badge tone={given === "deny" ? "error" : "success"}>{said[given]}</Badge>
          </span>
        )
      }
      footer={
        !given && (
          <>
            <Button variant="ghost" className="me-auto" onClick={() => say("deny")}>
              Deny
            </Button>
            {allowAlways && !high && (
              <Button variant="secondary" title={`Always allow ${allowAlways}`} onClick={() => say("always")}>
                Always allow
              </Button>
            )}
            <Button variant={high ? "destructive" : "primary"} onClick={() => say("once")}>
              Allow once
            </Button>
          </>
        )
      }
    >
      <div className={cn("grid gap-4 transition-opacity duration-200", given && "opacity-60")}>
        {detail && (
          <CodeLines code={detail} lines={false} label="Exactly what will run" className="max-h-52 rounded-md bg-field" />
        )}
        {facts.length > 0 && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {facts.map((f) => (
              <div key={f.label} className="contents">
                <dt className="text-muted-foreground">{f.label}</dt>
                <dd className="min-w-0 break-words">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {high && !given && <p className="text-[13px] text-warning">This can't be undone. Check it before you allow it.</p>}
        {allowAlways && !high && !given && (
          <p className="text-[13px] text-muted-foreground">Always allow covers {allowAlways}.</p>
        )}
      </div>
    </Card>
  );
}
