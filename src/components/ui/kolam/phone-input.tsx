"use client";
import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { FloatingNode, FloatingPortal, useDismiss, useInteractions } from "@floating-ui/react";
import { TbCheck, TbChevronDown, TbSearch } from "react-icons/tb";
import { popupClass, PopupTree, usePopup, usePopupMotion } from "@/lib/kolam/floating";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useOptionNav } from "@/lib/kolam/utils";

export type Country = { code: string; name: string; dial: string; groups: number[]; flag?: ReactNode };

/* Flags drawn on a 24 by 24 square, simplified to read at a small size inside a circle. */
const across = (...colors: string[]) =>
  colors.map((c, i) => (
    <rect key={i} y={(24 / colors.length) * i} width="24" height={24 / colors.length + 0.1} fill={c} />
  ));
const down = (...colors: string[]) =>
  colors.map((c, i) => (
    <rect key={i} x={(24 / colors.length) * i} width={24 / colors.length + 0.1} height="24" fill={c} />
  ));
const star = (x: number, y: number, r: number, fill: string) => (
  <path
    key={`${x} ${y}`}
    fill={fill}
    d={`M${Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        d = i % 2 ? r * 0.4 : r;
      return `${(x + d * Math.cos(a)).toFixed(2)} ${(y + d * Math.sin(a)).toFixed(2)}`;
    }).join("L")}Z`}
  />
);
const unionJack = (
  <>
    <rect width="24" height="24" fill="#012169" />
    <path d="M0 0l24 24M24 0L0 24" stroke="#fff" strokeWidth="5" />
    <path d="M0 0l24 24M24 0L0 24" stroke="#c8102e" strokeWidth="2" />
    <path d="M12 0v24M0 12h24" stroke="#fff" strokeWidth="8" />
    <path d="M12 0v24M0 12h24" stroke="#c8102e" strokeWidth="4.6" />
  </>
);
const flags: Record<string, ReactNode> = {
  IN: (
    <>
      {across("#ff9933", "#ffffff", "#138808")}
      <circle cx="12" cy="12" r="3.1" fill="none" stroke="#000080" strokeWidth=".7" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M12 9v6" stroke="#000080" strokeWidth=".3" transform={`rotate(${i * 15} 12 12)`} />
      ))}
    </>
  ),
  US: (
    <>
      {across("#b22234", "#fff", "#b22234", "#fff", "#b22234", "#fff", "#b22234")}
      <rect width="13" height="13.8" fill="#3c3b6e" />
      {[4, 7, 10].flatMap((y) => [3.5, 6.8, 10.1].map((x) => star(x, y, 1.2, "#fff")))}
    </>
  ),
  GB: unionJack,
  AE: (
    <>
      {across("#00732f", "#fff", "#000")}
      <rect width="7.5" height="24" fill="#e4002b" />
    </>
  ),
  AU: (
    <>
      <rect width="24" height="24" fill="#012169" />
      <svg width="12" height="12" viewBox="0 0 24 24">
        {unionJack}
      </svg>
      {[
        star(6.5, 17.5, 2.6, "#fff"),
        star(17.5, 5.5, 1.7, "#fff"),
        star(17.5, 18.5, 1.7, "#fff"),
        star(14.5, 11, 1.5, "#fff"),
        star(20.5, 10.5, 1.5, "#fff"),
      ]}
    </>
  ),
  BD: (
    <>
      <rect width="24" height="24" fill="#006a4e" />
      <circle cx="11" cy="12" r="6.2" fill="#f42a41" />
    </>
  ),
  BR: (
    <>
      <rect width="24" height="24" fill="#009739" />
      <path d="M12 3.5 22.5 12 12 20.5 1.5 12Z" fill="#fedd00" />
      <circle cx="12" cy="12" r="4.4" fill="#012169" />
      <path d="M7.8 11.2q4.6-.9 8.3 2.3" stroke="#fff" fill="none" />
    </>
  ),
  DE: across("#000", "#dd0000", "#ffce00"),
  ES: (
    <>
      <rect width="24" height="24" fill="#aa151b" />
      <rect y="6" width="24" height="12" fill="#f1bf00" />
      <path d="M6.5 9.5h4V13a2 2 0 0 1-4 0Z" fill="#aa151b" />
    </>
  ),
  FR: down("#002395", "#fff", "#ed2939"),
  ID: across("#ce1126", "#fff"),
  IT: down("#009246", "#fff", "#ce2b37"),
  JP: (
    <>
      <rect width="24" height="24" fill="#fff" />
      <circle cx="12" cy="12" r="5.6" fill="#bc002d" />
    </>
  ),
  LK: (
    <>
      <rect width="24" height="24" fill="#ffbe29" />
      <rect x="2" y="3.5" width="3.2" height="17" fill="#00534e" />
      <rect x="5.2" y="3.5" width="3.2" height="17" fill="#eb7400" />
      <rect x="9.6" y="3.5" width="13" height="17" fill="#8d153a" />
      <path
        d="M12.2 16.5V13q0-2 2-2.2l3-.3q0-2 1.6-2.4 1.6 0 1.6 1.7t-1.3 2.2l-.3 4.5h-1.3l-.2-3h-2.6l-.7 3Z"
        fill="#ffbe29"
      />
    </>
  ),
  MY: (
    <>
      {across("#cc0001", "#fff", "#cc0001", "#fff", "#cc0001", "#fff", "#cc0001", "#fff")}
      <rect width="14" height="12" fill="#010066" />
      <path d="M8.6 3.2a3.4 3.4 0 1 0 0 5.8 2.8 2.8 0 1 1 0-5.8Z" fill="#fc0" />
      {star(10, 6.1, 2, "#fc0")}
    </>
  ),
  NG: down("#008751", "#fff", "#008751"),
  NL: across("#ae1c28", "#fff", "#21468b"),
  SG: (
    <>
      {across("#ed2939", "#fff")}
      <path d="M8.6 2.6a3.9 3.9 0 1 0 0 7 4.6 4.6 0 0 1 0-7Z" fill="#fff" />
      {[
        [11.6, 3.4],
        [13.7, 5],
        [12.9, 7.6],
        [10.3, 7.6],
        [9.5, 5],
      ].map(([x, y]) => star(x, y, 1, "#fff"))}
    </>
  ),
  TH: across("#a51931", "#f4f5f8", "#2d2a4a", "#2d2a4a", "#f4f5f8", "#a51931"),
  ZA: (
    <>
      {across("#e03c31", "#001489")}
      <path d="M-2-2 12 12h14M-2 26 12 12" stroke="#fff" strokeWidth="8.4" fill="none" />
      <path d="M-4 1 7.5 12-4 23Z" fill="#ffb81c" />
      <path d="M-2-2 12 12h14M-2 26 12 12" stroke="#007749" strokeWidth="4.8" fill="none" />
      <path d="M-2 5.5 4.8 12-2 18.5Z" fill="#000" />
    </>
  ),
};

export const COUNTRIES: Country[] = [
  { code: "IN", name: "India", dial: "+91", groups: [5, 5] },
  { code: "AE", name: "United Arab Emirates", dial: "+971", groups: [2, 3, 4] },
  { code: "AU", name: "Australia", dial: "+61", groups: [3, 3, 3] },
  { code: "BD", name: "Bangladesh", dial: "+880", groups: [4, 6] },
  { code: "BR", name: "Brazil", dial: "+55", groups: [2, 5, 4] },
  { code: "FR", name: "France", dial: "+33", groups: [1, 2, 2, 2, 2] },
  { code: "DE", name: "Germany", dial: "+49", groups: [3, 8] },
  { code: "ID", name: "Indonesia", dial: "+62", groups: [3, 4, 4] },
  { code: "IT", name: "Italy", dial: "+39", groups: [3, 3, 4] },
  { code: "JP", name: "Japan", dial: "+81", groups: [2, 4, 4] },
  { code: "MY", name: "Malaysia", dial: "+60", groups: [2, 4, 4] },
  { code: "NL", name: "Netherlands", dial: "+31", groups: [1, 4, 4] },
  { code: "NG", name: "Nigeria", dial: "+234", groups: [3, 3, 4] },
  { code: "SG", name: "Singapore", dial: "+65", groups: [4, 4] },
  { code: "ZA", name: "South Africa", dial: "+27", groups: [2, 3, 4] },
  { code: "ES", name: "Spain", dial: "+34", groups: [3, 3, 3] },
  { code: "LK", name: "Sri Lanka", dial: "+94", groups: [2, 3, 4] },
  { code: "TH", name: "Thailand", dial: "+66", groups: [2, 3, 4] },
  { code: "GB", name: "United Kingdom", dial: "+44", groups: [4, 6] },
  { code: "US", name: "United States", dial: "+1", groups: [3, 3, 4] },
];

function Flag({ country }: { country: Country }) {
  const art = country.flag ?? flags[country.code];
  return (
    <span
      aria-hidden
      className="relative grid size-5 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-[9px] font-semibold after:absolute after:inset-0 after:rounded-full after:shadow-[inset_0_0_0_1px_rgb(0_0_0/.14)]"
    >
      {art ? (
        <svg viewBox="0 0 24 24" className="size-full">
          {art}
        </svg>
      ) : (
        country.code
      )}
    </span>
  );
}

const groupDigits = (digits: string, groups: number[]) => {
  const out: string[] = [];
  let i = 0;
  for (const g of groups) {
    if (i < digits.length) out.push(digits.slice(i, i + g));
    i += g;
  }
  return out.join(" ");
};

type PhoneInputProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange"> & {
  countries?: Country[];
  defaultCountry?: string;
  onValueChange?: (e164: string, complete: boolean) => void;
};
/** Reports the number in international form, such as +919876543210. Checks length only. */
export function PhoneInput(props: PhoneInputProps) {
  return (
    <PopupTree>
      <PhoneField {...props} />
    </PopupTree>
  );
}

function PhoneField({
  countries = COUNTRIES,
  defaultCountry = "IN",
  onValueChange,
  className,
  disabled,
  ...props
}: PhoneInputProps) {
  const id = useId();
  const number = useRef<HTMLInputElement>(null);
  const [country, setCountry] = useState(() => countries.find((c) => c.code === defaultCountry) ?? countries[0]);
  const [digits, setDigits] = useState("");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const update = (c: Country, raw: string) => {
    const total = c.groups.reduce((a, b) => a + b, 0);
    const d = raw.replace(/\D/g, "").slice(0, total);
    setCountry(c);
    setDigits(d);
    onValueChange?.(d ? c.dial + d : "", d.length === total);
  };

  const q = query.trim().toLowerCase();
  const found = countries.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase() === q ||
      c.dial.replace("+", "").startsWith(q.replace("+", "")),
  );
  const pick = (i: number) => {
    update(found[i], digits);
    toggle(false);
    number.current?.focus();
  };
  const nav = useOptionNav(found.length, pick);
  const toggle = (next: boolean) => {
    setOpen(next);
    if (!next) return;
    setQuery("");
    nav.setActive(countries.indexOf(country));
  };
  const { refs, floatingStyles, context, nodeId } = usePopup({ open, onOpenChange: toggle, gap: 8 });
  const { isMounted, panel } = usePopupMotion(context);
  const { getFloatingProps } = useInteractions([useDismiss(context)]);
  useEffect(() => {
    if (open) document.getElementById(`${id}-${nav.active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, nav.active, id]);

  return (
    <FloatingNode id={nodeId}>
      <div
        ref={refs.setReference}
        className={cn(
          "flex w-full rounded-md border border-border bg-field transition-[border-color,box-shadow] duration-220 focus-within:border-ring focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--ring)_24%,transparent)]",
          disabled && "opacity-50",
          className,
        )}
      >
        <button
          type="button"
          disabled={disabled}
          aria-label={`Country: ${country.name}, ${country.dial}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => toggle(!open)}
          className="flex shrink-0 items-center gap-2 rounded-s-md ps-2.5 pe-2 text-sm outline-none transition-colors duration-150 hover:bg-accent focus-visible:bg-accent"
        >
          <span key={country.code} className="animate-fade">
            <Flag country={country} />
          </span>
          <span className="tabular-nums">{country.dial}</span>
          <TbChevronDown
            aria-hidden
            className={cn(
              "text-xs text-muted-foreground transition-[rotate] duration-200 ease-glide",
              open && "rotate-180",
            )}
          />
        </button>
        <span aria-hidden className="my-2 w-px bg-border" />
        <input
          ref={number}
          type="tel"
          autoComplete="tel-national"
          disabled={disabled}
          value={groupDigits(digits, country.groups)}
          placeholder={groupDigits("9876543210987654", country.groups)}
          onChange={(e) => {
            const raw = e.target.value.trim();
            const match =
              raw.startsWith("+") &&
              [...countries]
                .sort((a, b) => b.dial.length - a.dial.length)
                .find((c) => raw.replace(/[^\d+]/g, "").startsWith(c.dial));
            update(match || country, match ? raw.replace(/[^\d+]/g, "").slice(match.dial.length) : raw);
          }}
          className="h-9 min-w-0 flex-1 rounded-e-md bg-transparent px-3 text-sm tabular-nums outline-none placeholder:text-muted-foreground/60"
          {...props}
        />
      </div>
      {isMounted && (
        <FloatingPortal>
          <div ref={refs.setFloating} style={floatingStyles} className="z-50" {...getFloatingProps()}>
            <div
              {...panel}
              className={cn(
                popupClass,
                "flex max-h-[min(20rem,var(--popup-max-h))] w-72 flex-col overflow-hidden text-sm",
              )}
            >
              <label className="flex h-10 shrink-0 items-center gap-2.5 border-b border-border px-3.5">
                <TbSearch aria-hidden className="text-muted-foreground" />
                <input
                  autoFocus
                  role="combobox"
                  aria-label="Search countries"
                  aria-expanded
                  aria-controls={id}
                  aria-autocomplete="list"
                  aria-activedescendant={found.length ? `${id}-${nav.active}` : undefined}
                  autoComplete="off"
                  placeholder="Country or code"
                  value={query}
                  className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
                  onChange={(e) => {
                    setQuery(e.target.value);
                    nav.setActive(0);
                  }}
                  onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => nav.onKeyDown(e)}
                />
              </label>
              <div
                id={id}
                role="listbox"
                aria-label="Countries"
                className="relative isolate overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:thin]"
              >
                <Glide to='[aria-selected="true"]' className="rounded-sm bg-accent" />
                {found.map((c, i) => (
                  <div
                    key={c.code}
                    id={`${id}-${i}`}
                    role="option"
                    aria-selected={i === nav.active}
                    onPointerMove={() => nav.setActive(i)}
                    onPointerDown={(e: PointerEvent) => e.preventDefault()}
                    onClick={() => pick(i)}
                    className="flex h-9 cursor-pointer items-center gap-3 rounded-sm px-2"
                  >
                    <Flag country={c} />
                    <span className={cn("flex-1 truncate", c.code === country.code && "font-medium")}>{c.name}</span>
                    <span className="text-muted-foreground tabular-nums">{c.dial}</span>
                    <span className="w-4">{c.code === country.code && <TbCheck />}</span>
                  </div>
                ))}
                {!found.length && (
                  <p className="px-2 py-6 text-center text-muted-foreground">No country matches "{query}"</p>
                )}
              </div>
            </div>
          </div>
        </FloatingPortal>
      )}
    </FloatingNode>
  );
}
