import type { ReactNode } from "react";
import type { Product } from "@/components/ui/kolam/product-cards";

/* Invented products, drawn here so no brand's photos are used. */
const Shot = ({ id, tint, children }: { id: string; tint: [string, string]; children: ReactNode }) => (
  <svg viewBox="0 0 200 200" aria-hidden>
    <defs>
      <radialGradient id={`${id}-bg`} cx=".5" cy=".35" r=".8">
        <stop offset="0" stopColor="#f6f5f3" />
        <stop offset="1" stopColor="#dcdad6" />
      </radialGradient>
      <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={tint[0]} />
        <stop offset="1" stopColor={tint[1]} />
      </linearGradient>
      <linearGradient id={`${id}-b`} x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={tint[0]} />
        <stop offset="1" stopColor={tint[1]} />
      </linearGradient>
      <radialGradient id={`${id}-s`}>
        <stop offset="0" stopOpacity=".28" />
        <stop offset="1" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="200" height="200" fill={`url(#${id}-bg)`} />
    {children}
  </svg>
);
const Headphones = ({ id, tint }: { id: string; tint: [string, string] }) => (
  <Shot id={id} tint={tint}>
    <ellipse cx="100" cy="172" rx="66" ry="9" fill={`url(#${id}-s)`} />
    <path
      d="M44 112V92a56 56 0 0 1 112 0v20"
      fill="none"
      stroke={`url(#${id}-a)`}
      strokeWidth="13"
      strokeLinecap="round"
    />
    <path d="M50 88a50 50 0 0 1 100 0" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="2.5" />
    <path d="M44 86v32M156 86v32" stroke="#8d8d92" strokeWidth="4" />
    <rect x="28" y="104" width="38" height="58" rx="19" fill={`url(#${id}-a)`} />
    <rect x="134" y="104" width="38" height="58" rx="19" fill={`url(#${id}-b)`} />
    <rect x="58" y="110" width="13" height="46" rx="6.5" fill="#26262a" />
    <rect x="129" y="110" width="13" height="46" rx="6.5" fill="#26262a" />
    <path d="M37 120q-3 13 0 26" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
  </Shot>
);
const Earbuds = ({ id, tint }: { id: string; tint: [string, string] }) => (
  <Shot id={id} tint={tint}>
    <ellipse cx="100" cy="168" rx="62" ry="8" fill={`url(#${id}-s)`} />
    <path d="M48 104q0-14 14-14h76q14 0 14 14v36q0 24-24 24H72q-24 0-24-24Z" fill={`url(#${id}-a)`} />
    <path d="M48 106h104" stroke="#000" strokeOpacity=".16" strokeWidth="2" />
    <circle cx="100" cy="126" r="2.4" fill="#4ade80" />
    {[
      [74, -14],
      [126, 14],
    ].map(([x, turn]) => (
      <g key={x} transform={`rotate(${turn} ${x} 70)`}>
        <rect x={x - 5} y="62" width="10" height="34" rx="5" fill={`url(#${id}-b)`} />
        <circle cx={x} cy="56" r="15" fill={`url(#${id}-a)`} />
        <circle cx={x + (turn > 0 ? -7 : 7)} cy="58" r="7.5" fill="#2b2b30" />
        <path
          d={`M${x - 8} 48q8-7 16 0`}
          stroke="#fff"
          strokeOpacity=".5"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    ))}
  </Shot>
);
const Speaker = ({ id, tint }: { id: string; tint: [string, string] }) => (
  <Shot id={id} tint={tint}>
    <ellipse cx="100" cy="170" rx="56" ry="8" fill={`url(#${id}-s)`} />
    <rect x="58" y="34" width="84" height="134" rx="26" fill={`url(#${id}-a)`} />
    <circle cx="100" cy="122" r="29" fill="#1f1f23" />
    <circle cx="100" cy="122" r="19" fill="#34343a" />
    <circle cx="100" cy="122" r="7" fill="#1f1f23" />
    <circle cx="100" cy="68" r="15" fill="#1f1f23" />
    <circle cx="100" cy="68" r="6" fill="#3d3d44" />
    <path d="M68 58v78" stroke="#fff" strokeOpacity=".3" strokeWidth="3" strokeLinecap="round" />
  </Shot>
);

export const products: Product[] = [
  {
    id: "quiet",
    name: "Halden Quiet 2 Over-Ear Noise Canceling Headphones",
    price: 21990,
    listPrice: 27490,
    merchant: "Northfold Audio",
    href: "#",
    image: <Headphones id="p1" tint={["#4a4a52", "#141417"]} />,
  },
  {
    id: "pebble",
    name: "Pebble Air Earbuds with Wireless Charging Case",
    price: 12490,
    merchant: "Halfmoon",
    href: "#",
    image: <Earbuds id="p2" tint={["#ffffff", "#cfd0d6"]} />,
  },
  {
    id: "drift",
    name: "Drift Light Folding Travel Headphones",
    price: 8990,
    listPrice: 9990,
    merchant: "Gridwork",
    href: "#",
    image: <Headphones id="p3" tint={["#e8d5c4", "#b58f74"]} />,
  },
  {
    id: "tonearm",
    name: "Tonearm One Portable Speaker",
    price: 6490,
    merchant: "Neem Labs",
    href: "#",
    image: <Speaker id="p4" tint={["#7f9c8c", "#3e5a4c"]} />,
  },
];
