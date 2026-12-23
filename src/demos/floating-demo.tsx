import { useState } from "react";
import {
  TbBolt,
  TbBox,
  TbBrowser,
  TbCloud,
  TbCode,
  TbDatabase,
  TbFileText,
  TbLock,
  TbPhone,
  TbRocket,
  TbShield,
  TbSparkles,
} from "react-icons/tb";
import { FloatingIcons } from "@/components/ui/kolam/floating-icons";
import { ColorDots } from "./shared";

export const floatIcons = [
  TbRocket,
  TbShield,
  TbBox,
  TbDatabase,
  TbCode,
  TbBrowser,
  TbSparkles,
  TbFileText,
  TbPhone,
  TbCloud,
  TbLock,
  TbBolt,
].map((Icon, i) => <Icon key={i} />);

const glows: Record<string, string> = { "#ff5e1f": "#ffe7a0", "#257de0": "#b9f0ff", "#6a4ce2": "#ffc6ec" };

export default function FloatingDemo() {
  const [color, setColor] = useState("#ff5e1f");
  return (
    <div className="grid w-full gap-6">
      <div className="flex justify-center">
        <ColorDots value={color} onChange={setColor} />
      </div>
      <FloatingIcons icons={floatIcons} color={color} glow={glows[color]}>
        <h3 className="text-4xl font-medium tracking-tight text-balance @2xl:text-5xl">Start small, ship often</h3>
        <p className="mx-auto mt-4 max-w-md text-lg text-balance">
          Everything your app needs, in one place, from the first commit to the thousandth.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            className="h-11 rounded-full bg-white px-6 font-medium text-neutral-900 transition-transform duration-200 ease-spring active:scale-96"
          >
            Get started
          </button>
          <button
            type="button"
            className="h-11 rounded-full bg-[color-mix(in_oklab,black_22%,var(--base))] px-6 font-medium text-white transition-transform duration-200 ease-spring active:scale-96"
          >
            Read the docs
          </button>
        </div>
      </FloatingIcons>
    </div>
  );
}
