import { lazy } from "react";
import { groups } from "./catalog";

/* One lazy file per group, so a visit downloads only the demos it shows. */
const views = Object.fromEntries(
  groups.map((group) => [
    group.id,
    lazy(async () => {
      const { default: all } = await group.load();
      return { default: ({ id }: { id: string }) => <>{all[id]}</> };
    }),
  ]),
);

export function DemoView({ id, group }: { id: string; group: string }) {
  const View = views[group];
  return <View id={id} />;
}
