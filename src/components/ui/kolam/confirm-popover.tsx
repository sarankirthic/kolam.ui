"use client";
import { type ReactElement, type ReactNode, useState } from "react";
import { type Placement } from "@floating-ui/react";
import { Button } from "@/components/ui/kolam/button";
import { Popover } from "@/components/ui/kolam/popover";

/** Asks "are you sure?" right beside the button. Use a Dialog when the loss is large. */
export function ConfirmPopover({
  trigger,
  title,
  description,
  confirm = "Delete",
  cancel = "Keep it",
  destructive = true,
  onConfirm,
  placement = "top",
}: {
  /** The button that opens it. */
  trigger: ReactElement;
  title: string;
  description?: ReactNode;
  confirm?: string;
  cancel?: string;
  destructive?: boolean;
  /** May be async. If it throws, the panel stays open and says so. */
  onConfirm: () => void | Promise<void>;
  placement?: Placement;
}) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const run = async () => {
    setState("busy");
    try {
      await onConfirm();
      setState("idle");
      setOpen(false);
    } catch {
      setState("failed");
    }
  };
  return (
    <Popover
      trigger={trigger}
      open={open}
      // Stays put while it is working, so the result is not missed.
      onOpenChange={(v) => {
        if (state === "busy") return;
        setState("idle");
        setOpen(v);
      }}
      placement={placement}
      label={title}
      className="w-72"
    >
      <p className="font-semibold">{title}</p>
      {description && <div className="mt-1 text-muted-foreground">{description}</div>}
      {state === "failed" && (
        <p role="alert" className="mt-2 text-destructive">
          That did not work. Try again.
        </p>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="ghost" size="sm" disabled={state === "busy"} onClick={() => setOpen(false)}>
          {cancel}
        </Button>
        <Button variant={destructive ? "destructive" : "primary"} size="sm" loading={state === "busy"} onClick={() => void run()}>
          {confirm}
        </Button>
      </div>
    </Popover>
  );
}
