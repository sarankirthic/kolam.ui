import { lazy, Suspense } from "react";
import {
  BentoCard,
  BentoCursors,
  BentoGrid,
  BentoLiveBars,
  BentoShield,
  BentoStat,
  BentoWorkflow,
} from "@/components/ui/kolam/bento-grid";

const Globe = lazy(async () => {
  const [{ Globe }, { MARKERS, ARCS }, { useTheme }] = await Promise.all([
    import("@/components/ui/kolam/globe"),
    import("./globe-data"),
    import("@/layout/theme"),
  ]);
  const homes = MARKERS.filter((m) => m.variant === "filled").map((m) => ({ ...m, size: 22 }));
  const links = ARCS.filter((a) => a.id.endsWith("-primary"));
  return {
    default: () => {
      const { theme } = useTheme();
      return (
        <Globe
          tone={theme === "dark" ? "dark" : "light"}
          markers={homes}
          arcs={links}
          dotDensity={40000}
          dotSize={0.012}
          initialLongitude={20}
          maxDpr={1.5}
          ariaLabel="Globe with five linked regions. Sample data."
        />
      );
    },
  };
});

export default function BentoDemo() {
  return (
    <BentoGrid>
      <BentoCard span={4} title="Automated workflows" description="Pick a trigger, add steps, and let it run.">
        <BentoWorkflow />
      </BentoCard>
      <BentoCard span={2} title="Locked down" description="Encrypted at rest and on the way.">
        <BentoShield />
      </BentoCard>
      <BentoCard span={2} title="Always there" description="Measured every minute, all year.">
        <BentoStat value="99.98%" note="uptime, sample figure" />
      </BentoCard>
      <BentoCard span={4} title="Live numbers" description="Charts that move as your data does. Sample data.">
        <BentoLiveBars />
      </BentoCard>
      <BentoCard span={3} title="Work together" description="See who is here and what they are pointing at.">
        <BentoCursors />
      </BentoCard>
      <BentoCard span={3} title="Close to everyone" description="Five regions, linked to one main store.">
        <div className="absolute inset-0">
          <Suspense>
            <Globe />
          </Suspense>
        </div>
      </BentoCard>
    </BentoGrid>
  );
}
