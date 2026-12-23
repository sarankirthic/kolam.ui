/* Landscapes drawn in code, used as the finished pictures in the image demo. */
const W = 1200,
  H = 900;
let seed = 1;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** A ridge line made of a few slow waves plus small bumps. */
const ridge = (y: number, tall: number, rough: number) => {
  const a = random() * 6,
    b = random() * 6;
  let d = `M0 ${H}V${y}`;
  for (let x = 0; x <= W; x += 12)
    d += `L${x} ${(y - tall * (0.5 + 0.5 * Math.sin(x / 190 + a)) - tall * 0.35 * Math.sin(x / 71 + b) - random() * rough).toFixed(1)}`;
  return d + `V${H}Z`;
};
const wrap = (defs: string, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`)}`;
const sky = (id: string, ...stops: string[]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const glow = (id: string, color: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

function hills() {
  seed = 11;
  const tones = ["#8fb8c4", "#6d9fae", "#4d8292", "#326574", "#1e4a57", "#10323d"];
  const palms = [150, 215, 930, 1010, 1085].map((x, i) => {
    const y = 742 + (i % 3) * 16,
      h = 120 + (i % 2) * 44,
      lean = i < 2 ? 16 : -18;
    const leaves = [-150, -115, -70, -30, 5, 40]
      .map(
        (t) => `<path d="M0 0q34 -16 74 14q-40 -6 -74 -14z" transform="translate(${x + lean} ${y - h}) rotate(${t})"/>`,
      )
      .join("");
    return `<path d="M${x} ${y}q${lean * 0.2} ${-h * 0.6} ${lean} ${-h}" stroke="#0a242c" stroke-width="7" fill="none"/><g fill="#0a242c">${leaves}</g>`;
  });
  return wrap(
    sky("s", "#f9d8b8", "#f7c5a3", "#e9b7a8", "#b9c9cc") + glow("g", "#fff3d6"),
    `<rect width="${W}" height="${H}" fill="url(#s)"/><circle cx="780" cy="270" r="300" fill="url(#g)"/><circle cx="780" cy="270" r="54" fill="#fffaf0"/>${tones.map((c, i) => `<path d="${ridge(400 + i * 78, 120 - i * 10, 4 + i)}" fill="${c}"/><rect y="${430 + i * 78}" width="${W}" height="90" fill="#f7d9c2" opacity="${0.13 - i * 0.02}"/>`).join("")}${palms.join("")}`,
  );
}
function boats() {
  seed = 23;
  const water = Array.from({ length: 90 }, (_, i) => {
    const y = 520 + (i / 90) ** 1.5 * 370,
      w = 30 + random() * 130 * (y / 700),
      x = 600 + (random() - 0.5) * (260 + (y - 520) * 2.2);
    return `<rect x="${(x - w / 2).toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${(2 + (y - 520) / 90).toFixed(1)}" rx="3" fill="#ffd9a0" opacity="${(0.25 + random() * 0.5).toFixed(2)}"/>`;
  }).join("");
  const boat = (x: number, y: number, k: number) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-120 0Q-70 34 0 34Q78 34 132 -14Q70 6 0 6Q-70 6 -120 0Z" fill="#2a1a33"/><path d="M-6 6V-128L78 -4Z" fill="#3a2340"/><path d="M-6 6V-150" stroke="#2a1a33" stroke-width="5"/><ellipse cx="0" cy="50" rx="112" ry="8" fill="#2a1a33" opacity=".35"/></g>`;
  const birds = [
    [260, 210],
    [330, 180],
    [392, 236],
    [880, 160],
  ]
    .map(
      ([x, y]) =>
        `<path d="M${x} ${y}q14 -14 26 0q12 -14 26 0" fill="none" stroke="#4a2c4f" stroke-width="4" stroke-linecap="round"/>`,
    )
    .join("");
  return wrap(
    sky("s", "#3d3a78", "#8a5a94", "#e8877f", "#ffc27a") +
      sky("w", "#e58c76", "#7c5488", "#2d2a5c") +
      glow("g", "#ffe6ad"),
    `<rect width="${W}" height="520" fill="url(#s)"/><circle cx="600" cy="500" r="330" fill="url(#g)"/><circle cx="600" cy="492" r="74" fill="#fff0c9"/><rect y="516" width="${W}" height="384" fill="url(#w)"/>${water}${birds}${boat(330, 640, 1.15)}${boat(905, 590, 0.7)}`,
  );
}
function dunes() {
  seed = 37;
  const stars = Array.from(
    { length: 170 },
    () =>
      `<circle cx="${(random() * W).toFixed(0)}" cy="${(random() * 480).toFixed(0)}" r="${(0.8 + random() * 1.8).toFixed(1)}" fill="#fff" opacity="${(0.3 + random() * 0.7).toFixed(2)}"/>`,
  ).join("");
  return wrap(
    sky("s", "#0b1238", "#26306e", "#6a4f94", "#d98a8a") +
      sky("a", "#c9705f", "#6d3a5a") +
      sky("b", "#a5506a", "#3b2350") +
      sky("c", "#6b3360", "#1b1236") +
      glow("g", "#dfe6ff"),
    `<rect width="${W}" height="${H}" fill="url(#s)"/>${stars}<circle cx="300" cy="200" r="190" fill="url(#g)" opacity=".6"/><circle cx="300" cy="200" r="46" fill="#f5f3ea"/><path d="M0 620Q300 500 620 590T1200 540V900H0Z" fill="url(#a)"/><path d="M0 700Q240 760 560 650T1200 690V900H0Z" fill="url(#b)"/><path d="M0 830Q420 690 760 800T1200 780V900H0Z" fill="url(#c)"/>`,
  );
}
export const scenes = [
  {
    prompt: "Misty hills behind coconut palms, early morning",
    src: hills(),
    colors: ["#f7c5a3", "#4d8292", "#f9d8b8", "#8fb8c4"],
  },
  {
    prompt: "Two fishing boats on a calm sea at sunset",
    src: boats(),
    colors: ["#e8877f", "#3d3a78", "#ffc27a", "#8a5a94"],
  },
  {
    prompt: "Desert dunes under a sky full of stars",
    src: dunes(),
    colors: ["#26306e", "#c9705f", "#6a4f94", "#0b1238"],
  },
];
