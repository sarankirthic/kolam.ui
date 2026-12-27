"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { TbCheck, TbCircleCheckFilled, TbCircleXFilled, TbClockX, TbCopy } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { QRCode } from "@/components/ui/kolam/qr-code";
import { Spinner } from "@/components/ui/kolam/spinner";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useCopy } from "@/lib/kolam/utils";

export type UpiStatus = "waiting" | "paid" | "failed";
export type UpiApp = {
  name: string;
  icon?: ReactNode;
  /** The app's own link prefix, from its documentation. Without it, the phone asks which app to use. */
  scheme?: string;
};

/** Asks for a UPI payment: scan the code, open an app, or copy the UPI ID. */
export function UpiPayment({
  upiId,
  payee,
  amount,
  note,
  reference,
  expiresAt,
  status,
  apps = [{ name: "Open a UPI app" }],
  onExpire,
  onRetry,
  className,
}: {
  /** Who gets the money, such as "shop@bank". */
  upiId: string;
  payee: string;
  /** In rupees. */
  amount: number;
  note?: string;
  /** Your own order number, sent along with the payment. */
  reference?: string;
  /** Time in milliseconds when the request ends. */
  expiresAt?: number;
  /** Only set "paid" once your server has heard it from the payment provider. */
  status: UpiStatus;
  /** Buttons for phones. */
  apps?: UpiApp[];
  onExpire?: () => void;
  onRetry?: () => void;
  className?: string;
}) {
  const [copied, copy] = useCopy();
  const [left, setLeft] = useState<number | null>(null);
  const expire = useRef(onExpire);
  expire.current = onExpire;
  const waiting = status === "waiting";
  useEffect(() => {
    if (!expiresAt || !waiting) return;
    let timer = 0;
    const tick = () => {
      const s = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setLeft(s);
      if (s) timer = window.setTimeout(tick, 500);
      else expire.current?.();
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [expiresAt, waiting]);
  const expired = waiting && !!expiresAt && left === 0;

  const query = Object.entries({ pa: upiId, pn: payee, am: amount.toFixed(2), cu: "INR", tn: note, tr: reference })
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v!)}`)
    .join("&");
  const price = amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: amount % 1 ? 2 : 0,
  });
  const result = {
    paid: { icon: <TbCircleCheckFilled className="text-success" />, title: "Payment received", text: `${price} paid to ${payee}` },
    failed: { icon: <TbCircleXFilled className="text-destructive" />, title: "Payment failed", text: "If money left your account, your bank will return it." },
    expired: { icon: <TbClockX className="text-muted-foreground" />, title: "This request has expired", text: "Ask for a new code to pay." },
    waiting: null,
  }[expired ? "expired" : status];
  return (
    <section
      aria-label={`Pay ${payee}`}
      className={cn("w-full max-w-sm overflow-hidden rounded-xl bg-card text-sm shadow-raised", className)}
    >
      <header className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-4">
        <span className="min-w-0">
          <span className="block truncate font-medium">{payee}</span>
          {note && <span className="block truncate text-[13px] text-muted-foreground">{note}</span>}
        </span>
        <span className="text-xl font-semibold tabular-nums">{price}</span>
      </header>
      {result ? (
        <div role="status" className="grid min-h-80 animate-rise content-center justify-items-center gap-2 p-6 text-center">
          <span aria-hidden className="animate-pop text-5xl">
            {result.icon}
          </span>
          <p className="text-base font-semibold">{result.title}</p>
          <p className="max-w-64 text-balance text-muted-foreground">{result.text}</p>
          {status !== "paid" && onRetry && (
            <Button className="mt-3" onClick={onRetry}>
              Try again
            </Button>
          )}
        </div>
      ) : (
        <div className="grid justify-items-center gap-4 p-5">
          <QRCode value={`upi://pay?${query}`} label="Scan with any UPI app" size={184} />
          <div className="flex w-full items-center gap-2 rounded-md bg-field py-1 ps-3 pe-1">
            <span className="min-w-0 flex-1 truncate">{upiId}</span>
            <Button data-sound="copy" variant="ghost" size="sm" onClick={() => copy(upiId)}>
              <Swap id={copied} className="gap-1.5">
                {copied ? <TbCheck className="text-success" /> : <TbCopy />}
                {copied ? "Copied" : "Copy ID"}
              </Swap>
            </Button>
          </div>
          {/* These links only work where a UPI app is installed, so they are for touch screens. */}
          <div className="hidden w-full gap-2 pointer-coarse:grid">
            {apps.map((a) => (
              <a
                key={a.name}
                href={`${a.scheme ?? "upi://pay"}?${query}`}
                className="flex h-10 items-center justify-center gap-2 rounded-md bg-secondary font-medium transition-colors duration-200 hover:bg-accent"
              >
                {a.icon}
                {a.name}
              </a>
            ))}
          </div>
          <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <Spinner size={14} label="Waiting for payment" />
            Waiting for payment
            {left !== null && (
              <span role="timer" className={cn("tabular-nums", left <= 30 && "font-medium text-warning")}>
                {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
              </span>
            )}
          </p>
        </div>
      )}
    </section>
  );
}
