"use client";
import { type ComponentProps, useId, useState } from "react";
import { TbCheck, TbEye, TbEyeOff, TbPoint } from "react-icons/tb";
import { Input } from "@/components/ui/kolam/input";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type PasswordRule = { label: string; test: (password: string) => boolean };
const defaultRules: PasswordRule[] = [
  { label: "At least 12 characters", test: (p) => p.length >= 12 },
  { label: "Upper and lower case letters", test: (p) => /\p{Ll}/u.test(p) && /\p{Lu}/u.test(p) },
  { label: "A number or symbol", test: (p) => /[^\p{L}\s]/u.test(p) },
];
const words = ["Too weak", "Weak", "Nearly there", "Strong"];

/** A password field you can reveal. With `meter`, it lists what a new password still needs. */
export function PasswordInput({
  meter,
  rules = defaultRules,
  className,
  onChange,
  ...props
}: Omit<ComponentProps<typeof Input>, "type" | "start" | "end"> & {
  /** For choosing a new password. Leave it off when signing in. */
  meter?: boolean;
  /** This is guidance only. Check the password on your server too. */
  rules?: PasswordRule[];
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const [inner, setInner] = useState(String(props.defaultValue ?? ""));
  const text = props.value === undefined ? inner : String(props.value);
  const passed = rules.filter((r) => r.test(text)).length;
  const level = Math.round((passed / rules.length) * 3);
  return (
    <div className={cn("grid w-full gap-2.5", className)}>
      <Input
        autoComplete={meter ? "new-password" : "current-password"}
        spellCheck={false}
        autoCapitalize="none"
        {...props}
        type={shown ? "text" : "password"}
        aria-describedby={[props["aria-describedby"], meter && id].filter(Boolean).join(" ") || undefined}
        onChange={(e) => {
          setInner(e.target.value);
          onChange?.(e);
        }}
        end={
          <button
            type="button"
            aria-label="Show password"
            aria-pressed={shown}
            onClick={() => setShown(!shown)}
            className="grid size-7 place-items-center rounded-sm text-base transition-[color,background-color] duration-200 hover:bg-accent hover:text-foreground"
          >
            <Swap id={shown}>{shown ? <TbEyeOff /> : <TbEye />}</Swap>
          </button>
        }
      />
      {meter && (
        <div id={id} className="grid gap-2 text-[13px]">
          <div className="flex items-center gap-3">
            <span aria-hidden className="flex flex-1 gap-1">
              {[1, 2, 3].map((n) => (
                <span key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-input/60">
                  <span
                    className={cn(
                      "block h-full origin-left rounded-full transition-[scale,background-color] duration-260 ease-glide rtl:origin-right",
                      text && level >= n ? "scale-x-100" : "scale-x-0",
                      level === 3 ? "bg-success" : level === 2 ? "bg-highlight" : "bg-destructive",
                    )}
                  />
                </span>
              ))}
            </span>
            <span aria-live="polite" className="w-20 text-end text-muted-foreground">
              {text && words[level]}
            </span>
          </div>
          <ul className="grid gap-1 text-muted-foreground">
            {rules.map((r) => {
              const ok = r.test(text);
              return (
                <li key={r.label} className={cn("flex items-center gap-1.5 transition-colors", ok && "text-foreground")}>
                  <Swap id={ok}>{ok ? <TbCheck aria-hidden className="text-success" /> : <TbPoint aria-hidden />}</Swap>
                  {r.label}
                  <span className="sr-only">{ok ? ", done" : ", still needed"}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
