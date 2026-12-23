import type { RegionArc, RegionCallout, RegionHeatPoint, RegionMarker } from "@/components/ui/kolam/globe";

// Data reliability engineering (DRE) demo. Everything here is sample content; figures are made up.
//
// Each region is a cluster: source → pipeline → regional warehouse, plus a monitor or BI consumer.
// Regional warehouses replicate to the primary warehouse in US East over long arcs, some of them
// crossing to the far side of the globe.

type Role = "source" | "pipeline" | "warehouse" | "monitor" | "consumer";
const ICON: Record<Role, RegionMarker["icon"]> = {
  source: "database",
  pipeline: "pipeline",
  warehouse: "warehouse",
  monitor: "monitor",
  consumer: "dashboard",
};
const node = (id: string, role: Role, latitude: number, longitude: number, label: string): RegionMarker => ({
  id,
  latitude,
  longitude,
  label,
  icon: ICON[role],
  variant: role === "warehouse" ? "filled" : "outline",
  size: role === "warehouse" ? 40 : 34,
});

export const MARKERS: RegionMarker[] = [
  // US East: primary warehouse
  node("use-wh", "warehouse", 39.0, -77.5, "Primary warehouse, US East"),
  node("use-src", "source", 47.0, -91.0, "Orders database, Chicago"),
  node("use-pipe", "pipeline", 31.5, -86.0, "Ingestion pipeline"),
  node("use-mon", "monitor", 30.0, -70.0, "Freshness monitor"),
  node("use-bi", "consumer", 49.0, -66.0, "BI dashboards"),
  // Europe
  node("eu-wh", "warehouse", 50.1, 8.7, "Replica warehouse, Frankfurt"),
  node("eu-src", "source", 57.0, -7.0, "Events stream, UK"),
  node("eu-pipe", "pipeline", 41.0, -3.0, "Transform jobs"),
  node("eu-mon", "monitor", 60.0, 25.0, "Quality checks"),
  // India
  node("in-wh", "warehouse", 19.1, 72.9, "Replica warehouse, Mumbai"),
  node("in-src", "source", 28.6, 77.2, "Payments database, Delhi"),
  node("in-pipe", "pipeline", 12.0, 80.5, "CDC pipeline"),
  node("in-bi", "consumer", 24.0, 89.0, "ML features"),
  // Southeast Asia
  node("sea-wh", "warehouse", 1.4, 103.8, "Replica warehouse, Singapore"),
  node("sea-src", "source", 14.0, 100.5, "App events, Bangkok"),
  node("sea-pipe", "pipeline", -6.5, 107.0, "Ingestion, Jakarta"),
  node("sea-mon", "monitor", 10.0, 117.0, "Schema monitor"),
  node("jp-bi", "consumer", 35.7, 139.7, "Analytics, Tokyo"),
  // South America
  node("sa-wh", "warehouse", -23.5, -46.6, "Replica warehouse, São Paulo"),
  node("sa-src", "source", -13.0, -56.0, "Orders database"),
  node("sa-pipe", "pipeline", -32.0, -57.0, "Batch loads"),
  node("sa-bi", "consumer", -9.0, -40.0, "Finance reports"),
];

const local = (from: string, to: string, speed = 1.2): RegionArc => ({ id: `${from}-${to}`, from, to, speed });
const replicate = (from: string, speed = 0.7): RegionArc => ({
  id: `${from}-primary`,
  from,
  to: "use-wh",
  speed,
  opacity: 0.6,
});

export const ARCS: RegionArc[] = [
  // local flows: source → pipeline → warehouse → consumer, monitors on pipelines/warehouses
  local("use-src", "use-pipe"),
  local("use-pipe", "use-wh"),
  local("use-wh", "use-bi"),
  local("use-mon", "use-wh", 0.9),
  local("eu-src", "eu-pipe"),
  local("eu-pipe", "eu-wh"),
  local("eu-mon", "eu-wh", 0.9),
  local("in-src", "in-pipe"),
  local("in-pipe", "in-wh"),
  local("in-wh", "in-bi"),
  local("sea-src", "sea-pipe"),
  local("sea-pipe", "sea-wh"),
  local("sea-mon", "sea-wh", 0.9),
  local("sea-wh", "jp-bi", 1),
  local("sa-src", "sa-pipe"),
  local("sa-pipe", "sa-wh"),
  local("sa-wh", "sa-bi"),
  // long replication links to the primary; India and Singapore cross to the far side
  replicate("eu-wh", 0.8),
  replicate("in-wh", 0.6),
  replicate("sea-wh", 0.55),
  replicate("sa-wh", 0.75),
];

/** One card per region, pinned beside its warehouse (on the open-ocean side). Only the region facing you shows. */
export const CALLOUTS: RegionCallout[] = [
  {
    id: "c-use",
    title: "99.7% on time",
    body: "of tables land within their freshness SLA.",
    anchor: { marker: "use-wh", offset: [30, -16] },
  },
  {
    id: "c-eu",
    title: "1.2M checks",
    body: "data quality checks passed today.",
    anchor: { marker: "eu-wh", offset: [-240, 10] },
  },
  {
    id: "c-in",
    title: "94% caught early",
    body: "of incidents caught before a dashboard broke.",
    anchor: { marker: "in-wh", offset: [-236, -12] },
  },
  {
    id: "c-sea",
    title: "4 min MTTD",
    body: "median time to detect a broken pipeline.",
    anchor: { marker: "sea-wh", offset: [30, -16] },
  },
  {
    id: "c-sa",
    title: "99.4% on time",
    body: "of daily loads met their freshness SLA.",
    anchor: { marker: "sa-wh", offset: [30, -16] },
  },
];

/** Data volume by city: made-up relative rows/events processed per metro. */
export const CITY_HEAT: RegionHeatPoint[] = [
  { latitude: 40.71, longitude: -74.01, value: 0.9 }, // New York
  { latitude: 34.05, longitude: -118.24, value: 0.6 }, // Los Angeles
  { latitude: 41.88, longitude: -87.63, value: 0.45 }, // Chicago
  { latitude: 19.43, longitude: -99.13, value: 0.5 }, // Mexico City
  { latitude: -23.55, longitude: -46.63, value: 0.6 }, // São Paulo
  { latitude: -34.6, longitude: -58.38, value: 0.35 }, // Buenos Aires
  { latitude: 51.51, longitude: -0.13, value: 0.6 }, // London
  { latitude: 48.86, longitude: 2.35, value: 0.55 }, // Paris
  { latitude: 52.52, longitude: 13.4, value: 0.4 }, // Berlin
  { latitude: 30.04, longitude: 31.24, value: 0.4 }, // Cairo
  { latitude: 6.52, longitude: 3.38, value: 0.55 }, // Lagos
  { latitude: 25.2, longitude: 55.27, value: 0.4 }, // Dubai
  { latitude: 28.61, longitude: 77.21, value: 0.85 }, // Delhi
  { latitude: 19.08, longitude: 72.88, value: 0.7 }, // Mumbai
  { latitude: 12.97, longitude: 77.59, value: 0.7 }, // Bengaluru
  { latitude: 13.08, longitude: 80.27, value: 0.55 }, // Chennai
  { latitude: 31.23, longitude: 121.47, value: 0.8 }, // Shanghai
  { latitude: 35.68, longitude: 139.69, value: 0.7 }, // Tokyo
  { latitude: 37.57, longitude: 126.98, value: 0.55 }, // Seoul
  { latitude: -6.21, longitude: 106.85, value: 0.6 }, // Jakarta
  { latitude: -33.87, longitude: 151.21, value: 0.4 }, // Sydney
];
