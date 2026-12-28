import { lazy, type ReactNode, useEffect, useState } from "react";
import { TbBell, TbChevronRight, TbCreditCard, TbCheck, TbPackage, TbTruckDelivery, TbHome, TbCurrencyRupee, TbAlertTriangle } from "react-icons/tb";
import { CycleBars } from "@/components/ui/kolam/cycle-bars";
import { CycleRing, type CycleRingDay } from "@/components/ui/kolam/cycle-ring";
import { Slider } from "@/components/ui/kolam/slider";
import { Spreadsheet } from "@/components/ui/kolam/spreadsheet";
import { PricingTable } from "@/components/ui/kolam/pricing-table";
import { JsonViewer } from "@/components/ui/kolam/json-viewer";
import { Countdown } from "@/components/ui/kolam/countdown";
import { UptimeBars, type UptimeDay } from "@/components/ui/kolam/uptime-bars";
import { Treemap } from "@/components/ui/kolam/treemap";
import { RadarChart } from "@/components/ui/kolam/radar-chart";
import { DonutChart } from "@/components/ui/kolam/donut-chart";
import { Gauge } from "@/components/ui/kolam/gauge";
import { FunnelChart } from "@/components/ui/kolam/funnel-chart";
import { OrgChart } from "@/components/ui/kolam/org-chart";
import { GanttChart } from "@/components/ui/kolam/gantt-chart";
import { Timeline } from "@/components/ui/kolam/timeline";
import { StatCard } from "@/components/ui/kolam/stat-card";
import { ActivityHeatmap } from "@/components/ui/kolam/activity-heatmap";
import { EventCalendar, type CalendarEvent } from "@/components/ui/kolam/event-calendar";
import { ImageComparison } from "@/components/ui/kolam/image-comparison";
import { CommentThread, type ThreadComment } from "@/components/ui/kolam/comment-thread";
import { Advertisement } from "@/components/ui/kolam/advertisement";
import { Attachment } from "@/components/ui/kolam/attachment";
import { Avatar, AvatarGroup } from "@/components/ui/kolam/avatar";
import { Badge } from "@/components/ui/kolam/badge";
import { Button } from "@/components/ui/kolam/button";
import { Chart } from "@/components/ui/kolam/chart";
import { CrmTable } from "@/components/ui/kolam/crm-table";
import { GroupedTable } from "@/components/ui/kolam/grouped-table";
import { ImageGallery } from "@/components/ui/kolam/image-gallery";
import { Item } from "@/components/ui/kolam/item";
import { KanbanBoard } from "@/components/ui/kolam/kanban-board";
import { Kbd } from "@/components/ui/kolam/kbd";
import { Lightbox } from "@/components/ui/kolam/lightbox";
import { Marker } from "@/components/ui/kolam/marker";
import { ImmerseCard } from "@/components/ui/kolam/immerse-card";
import { HoverCard } from "@/components/ui/kolam/hover-card";
import { PaymentCard, type PaymentCardTheme } from "@/components/ui/kolam/payment-card";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { QRTreeMaker } from "@/components/ui/kolam/qr-tree";
import { RegionMap } from "@/components/ui/kolam/region-map";
import { Switch } from "@/components/ui/kolam/switch";
import { Table } from "@/components/ui/kolam/table";
import { toast } from "@/components/ui/kolam/toast";
import { QRDemo } from "./qr-demo";
import { ReceiptDemo } from "./receipt-demo";
import { Row, SelectState, art, rupees } from "./shared";

function BadgeDemo() {
  const steps = [
    ["Queued", "neutral"],
    ["Building", "warning"],
    ["Live", "success"],
  ] as const;
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % 3), 1700);
    return () => clearInterval(t);
  }, []);
  return (
    <Row className="stagger justify-center">
      <Badge tone={steps[i][1]} dot>
        {steps[i][0]}
      </Badge>
      <Badge>Draft</Badge>
      <Badge tone="primary">New</Badge>
      <Badge tone="success" dot>
        Healthy
      </Badge>
      <Badge tone="warning" dot>
        Degraded
      </Badge>
      <Badge tone="error" dot>
        Down
      </Badge>
      <Badge tone="outline">v1.0</Badge>
    </Row>
  );
}

type Invoice = { id: string; client: string; status: string; amount: number; team: string };

const invoices: Invoice[] = [
  { id: "INV-1042", client: "Marina Freight", status: "Paid", amount: 84000, team: "South" },
  { id: "INV-1043", client: "Neem Labs", status: "Due", amount: 126500, team: "South" },
  { id: "INV-1044", client: "Tidal", status: "Late", amount: 39900, team: "West" },
  { id: "INV-1045", client: "Gridwork", status: "Paid", amount: 210000, team: "West" },
  { id: "INV-1046", client: "Halfmoon", status: "Due", amount: 57250, team: "North" },
];

const invoiceColumns = [
  { key: "id", header: "Invoice", sortBy: (r: Invoice) => r.id },
  { key: "client", header: "Client", sortBy: (r: Invoice) => r.client },
  {
    key: "status",
    header: "Status",
    cell: (r: Invoice) => (
      <Badge dot tone={r.status === "Paid" ? "success" : r.status === "Late" ? "error" : "warning"}>
        {r.status}
      </Badge>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    align: "end" as const,
    sortBy: (r: Invoice) => r.amount,
    cell: (r: Invoice) => rupees(r.amount),
  },
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"].map((month, i) => ({
  month,
  web: [120, 142, 138, 171, 190, 184, 220, 246, 239, 281][i],
  mobile: [60, 71, 88, 102, 97, 131, 158, 163, 201, 224][i],
  api: [22, 25, 31, 30, 42, 47, 52, 66, 71, 83][i],
}));

const gallery = art.map((src, i) => ({
  src,
  alt: `Kolam pattern ${i + 1}`,
  caption: ["Threshold", "Turmeric", "Night", "Vermilion", "Morning", "Festival"][i],
  tall: i === 0,
  wide: i === 3,
}));

const GlobeDemo = lazy(() => import("./globe"));
const cardMark = (
  <svg viewBox="0 0 40 24">
    <path d="M2 22 14 2l8 13 5-7 11 14Z" fill="currentColor" />
  </svg>
);

/** A made-up year: busier on weekdays, with a few quiet spells. */
const activity = () => {
  const out: Record<string, number> = {};
  const now = new Date();
  for (let i = 0; i < 371; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const wave = Math.sin(i / 19) + Math.sin(i * 12.9898) * 1.4 + (d.getDay() % 6 ? 0.9 : -0.8);
    const id = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
    out[id] = Math.max(0, Math.round(wave * 3));
  }
  return out;
};
const counts = activity();

/** Days from today and hours, so the sample week is always this one. */
const at = (days: number, hour: number, minute = 0) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, hour, minute);
};
const EVENTS: CalendarEvent[] = [
  { id: "1", title: "Team planning", start: at(0, 10), end: at(0, 11, 30) },
  { id: "2", title: "Call with Neem Labs", start: at(0, 11), end: at(0, 12), color: "var(--chart-2)" },
  { id: "3", title: "Dentist", start: at(1, 16), end: at(1, 17), color: "var(--chart-7)" },
  { id: "4", title: "Offsite", start: at(2, 0), end: at(4, 0), allDay: true, color: "var(--chart-3)" },
  { id: "5", title: "Design review", start: at(-1, 14), end: at(-1, 15) },
  { id: "6", title: "Launch", start: at(6, 9), end: at(6, 10), color: "var(--chart-8)" },
  { id: "7", title: "Invoices due", start: at(-5, 0), end: at(-4, 0), allDay: true, color: "var(--chart-4)" },
];

function CommentDemo() {
  const [resolved, setResolved] = useState(false);
  const [comments, setComments] = useState<ThreadComment[]>([
    {
      id: "1",
      author: "Priya Raman",
      time: "2 hours ago",
      text: "Should the total include tax here?",
      reactions: [{ emoji: "👀", count: 2 }],
    },
    { id: "2", author: "Dev Pillai", time: "1 hour ago", text: "Yes. I will add a line that says so." },
  ]);
  const react = (id: string, emoji: string) =>
    setComments((all) =>
      all.map((c) => {
        if (c.id !== id) return c;
        const list = c.reactions ?? [];
        const old = list.find((r) => r.emoji === emoji);
        if (!old) return { ...c, reactions: [...list, { emoji, count: 1, mine: true }] };
        const next = { emoji, mine: !old.mine, count: old.count + (old.mine ? -1 : 1) };
        return { ...c, reactions: list.map((r) => (r === old ? next : r)).filter((r) => r.count > 0) };
      }),
    );
  return (
    <CommentThread
      comments={comments}
      resolved={resolved}
      onResolvedChange={setResolved}
      onReact={react}
      onReply={(text) =>
        setComments((all) => [...all, { id: String(all.length + 1), author: "You", time: "Just now", text }])
      }
      className="max-w-md"
    />
  );
}

const AudioPlayerDemo = lazy(() => import("./audio-player-demo"));
const EquationDemo = lazy(() => import("./equation-demo"));
const FunctionPlotDemo = lazy(() => import("./function-plot-demo"));

function GaugeDemo() {
  const [load, setLoad] = useState(62);
  return (
    <div className="grid w-full max-w-xs justify-items-center gap-7">
      <Gauge
        label="Server load"
        value={load}
        format={(n) => `${n}%`}
        zones={[
          { to: 60, tone: "success", name: "Healthy" },
          { to: 85, tone: "warning", name: "Busy" },
          { to: 100, tone: "destructive", name: "Overloaded" },
        ]}
      />
      <Slider label="Try a reading" value={load} onValueChange={setLoad} />
    </div>
  );
}

const isoDay = (ago: number) => new Date(Date.now() - ago * 864e5).toISOString().slice(0, 10);
const service = (bad: Record<number, [UptimeDay["status"], string?]>): UptimeDay[] =>
  Array.from({ length: 60 }, (_, i) => {
    const ago = 59 - i;
    return { date: isoDay(ago), status: bad[ago]?.[0] ?? "up", note: bad[ago]?.[1] };
  });

function CountdownDemo() {
  const [end, setEnd] = useState(() => Date.now() + (2 * 86400 + 7 * 3600 + 41 * 60) * 1000);
  return (
    <div className="grid justify-items-center gap-6">
      <Countdown to={end} label="Doors open">
        <p className="text-2xl font-semibold tracking-tight">Doors are open</p>
      </Countdown>
      <Row>
        <Button variant="outline" size="sm" onClick={() => setEnd(Date.now() + 5000)}>
          Five seconds left
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setEnd(Date.now() + 3 * 86400e3)}>
          Three days left
        </Button>
      </Row>
    </div>
  );
}

const cycleDays = Array.from({ length: 29 }, (_, i): CycleRingDay => {
  if (i < 5) return { mark: "solid" };
  if (i >= 9 && i <= 15) return { mark: "diamond", color: "var(--chart-3)" };
  return i >= 27 ? { mark: "outline" } : {};
});

const demos: Record<string, ReactNode> = {
  "cycle-ring": (
    <CycleRing days={cycleDays} current={12} label="Day 12 of about 29. Days 1 to 5 are marked.">
      <p className="text-sm text-muted-foreground">Day</p>
      <p className="text-5xl font-semibold tabular-nums">12</p>
      <p className="mt-1 text-sm text-muted-foreground">of about 29</p>
    </CycleRing>
  ),

  "cycle-bars": (
    <CycleBars
      className="max-w-md"
      label="Recent cycles"
      filledLabel="period days"
      rows={[
        { id: "4", label: "Since 2 May", length: 12, filled: 5, open: true },
        { id: "3", label: "3 Apr to 1 May", length: 29, filled: 5 },
        { id: "2", label: "4 Mar to 2 Apr", length: 30, filled: 4 },
        { id: "1", label: "5 Feb to 3 Mar", length: 27, filled: 6 },
      ]}
    />
  ),

  table: (
    <SelectState init={["INV-1043"]}>
      {(v, set) => (
        <Table
          caption="Invoices"
          columns={invoiceColumns}
          rows={invoices}
          rowId={(r) => r.id}
          selected={v}
          onSelectedChange={set}
        />
      )}
    </SelectState>
  ),

  "crm-table": (
    <CrmTable
      contacts={[
        {
          id: "1",
          name: "Priya Raman",
          company: "Neem Labs",
          email: "priya@example.com",
          stage: "Proposal",
          value: 480000,
          lastContact: "2026-12-18",
        },
        {
          id: "2",
          name: "Arjun Mehta",
          company: "Tidal",
          email: "arjun@example.com",
          stage: "Lead",
          value: 120000,
          lastContact: "2026-12-11",
        },
        {
          id: "3",
          name: "Fatima Khan",
          company: "Gridwork",
          email: "fatima@example.com",
          stage: "Won",
          value: 910000,
          lastContact: "2026-12-20",
        },
        {
          id: "4",
          name: "Dev Pillai",
          company: "Halfmoon",
          email: "dev@example.com",
          stage: "Qualified",
          value: 265000,
          lastContact: "2026-12-02",
        },
      ]}
    />
  ),

  "grouped-table": (
    <GroupedTable
      caption="Invoices by region"
      columns={invoiceColumns}
      rows={invoices}
      rowId={(r) => r.id}
      groupBy={(r) => r.team}
      summary={(r) => rupees(r.reduce((a, x) => a + x.amount, 0))}
    />
  ),

  "kanban-board": (
    <KanbanBoard
      columns={[
        { id: "todo", title: "To do" },
        { id: "doing", title: "Doing", limit: 2 },
        { id: "done", title: "Done" },
      ]}
      cards={[
        { id: "1", title: "Write the import guide", column: "todo", meta: <Badge>Docs</Badge> },
        { id: "2", title: "Test on Safari", column: "todo", meta: <Badge tone="warning">Bug</Badge> },
        { id: "3", title: "Dark theme for charts", column: "doing", meta: <Avatar name="Dev Pillai" size={22} /> },
        { id: "4", title: "Keyboard support for menus", column: "done" },
      ]}
    />
  ),

  chart: (
    <div className="grid w-full gap-10">
      <Chart
        title="Requests per day, thousands"
        data={months}
        x="month"
        series={[
          { key: "web", label: "Web" },
          { key: "mobile", label: "Mobile" },
          { key: "api", label: "API" },
        ]}
      />
      <div className="grid gap-10 lg:grid-cols-2">
        <Chart
          type="bar"
          title="Web and mobile"
          height={200}
          data={months.slice(4)}
          x="month"
          series={[
            { key: "web", label: "Web" },
            { key: "mobile", label: "Mobile" },
          ]}
        />
        <Chart type="area" title="API" height={200} data={months} x="month" series={[{ key: "api", label: "API" }]} />
      </div>
    </div>
  ),

  "region-map": (
    <SelectState init={["shapes"]}>
      {(v, set) => (
        <div className="grid w-full max-w-md justify-items-center gap-5">
          <ToggleGroup
            label="Map style"
            value={v}
            onValueChange={(next) => next.length && set(next)}
            options={[
              { value: "shapes", label: "States" },
              { value: "dots", label: "Dots" },
            ]}
          />
          <RegionMap
            view={v[0] as "shapes" | "dots"}
            label="Orders by state"
            values={{
              TN: 9200,
              KA: 8100,
              MH: 7600,
              KL: 5200,
              TS: 4900,
              AP: 4100,
              DL: 6900,
              UP: 3600,
              GJ: 3900,
              RJ: 2100,
              WB: 3300,
              PB: 1500,
              HR: 1900,
              MP: 1300,
              OD: 900,
              BR: 800,
              AS: 600,
              GA: 700,
              JH: 500,
              CG: 450,
              UK: 400,
              HP: 300,
              JK: 260,
            }}
          />
        </div>
      )}
    </SelectState>
  ),

  item: (
    <div className="w-full max-w-md divide-y divide-border rounded-lg border border-border bg-card p-1">
      <Item
        media={<TbBell />}
        title="Notifications"
        description="Email and phone"
        end={<Switch label="On" defaultChecked />}
      />
      <Item
        media={<TbCreditCard />}
        title="Billing"
        description="Next charge on 1 January"
        end={<TbChevronRight />}
        href="/components/table"
      />
    </div>
  ),

  avatar: (
    <Row>
      <Avatar name="Priya Raman" size={44} status="online" />
      <Avatar name="Arjun Mehta" size={44} status="away" />
      <Avatar name="Pattern" src={art[0]} size={44} />
      <AvatarGroup
        people={["Fatima Khan", "Dev Pillai", "Mei Lin", "Tom Reed", "Ana Cruz", "Joy Obi"].map((name) => ({ name }))}
        max={3}
      />
    </Row>
  ),

  badge: <BadgeDemo />,

  marker: (
    <p className="max-w-prose text-lg leading-9">
      The line must <Marker kind="circle">never lift</Marker> from the floor. It passes <Marker>every dot once</Marker>,
      crosses itself, and <Marker kind="underline">ends where it began</Marker>.{" "}
      <Marker kind="strike">Corners are sharp.</Marker>
    </p>
  ),

  kbd: (
    <Row>
      <Kbd keys={["mod", "K"]} />
      <Kbd keys={["shift", "enter"]} />
      <Kbd keys={["alt", "up"]} />
      <Kbd keys={["Esc"]} />
    </Row>
  ),

  attachment: (
    <div className="grid w-full max-w-md gap-2">
      <Attachment name="floor-plan.pdf" size={482000} onRemove={() => toast("Removed")} />
      <Attachment name="threshold.png" preview={art[0]} progress={64} />
      <Attachment name="recording.mov" error="Larger than the 25 MB limit" />
    </div>
  ),

  "image-gallery": <ImageGallery images={gallery} />,

  lightbox: (
    <SelectState<number | null> init={null}>
      {(v, set) => (
        <>
          <Button variant="outline" onClick={() => set(2)}>
            Open the third image
          </Button>
          <Lightbox images={gallery} index={v} onIndexChange={set} />
        </>
      )}
    </SelectState>
  ),

  "qr-code": <QRDemo />,

  "qr-tree": <QRTreeMaker />,

  "track-receipt": <ReceiptDemo />,

  globe: <GlobeDemo />,

  "immerse-card": (
    <ImmerseCard
      logo={
        <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Logo placeholder">
          <rect
            x="2"
            y="2"
            width="60"
            height="60"
            rx="12"
            fill="none"
            stroke="#9aa5b5"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
        </svg>
      }
      title="Cloud-Native Data at Scale"
      description="Resilient analytics ecosystems, modern lakehouse architectures, and enterprise data foundations built for performance and growth."
      tags={["Data Engineering", "Analytics Platforms", "Cloud Scalability"]}
    />
  ),

  "hover-card": <HoverCard title="Card title" href="#" />,

  "payment-card": (
    <SelectState init={["ink"]}>
      {(v, set) => (
        <div className="grid w-full max-w-sm justify-items-center gap-7">
          <PaymentCard
            number="4000 1234 5678 9010"
            holder="Asha Raman"
            expiry="09/31"
            code="482"
            issuer="Northfold"
            mark={cardMark}
            backNote="Lost card? Lock it in the app first."
            theme={v[0] as PaymentCardTheme}
          />
          <ToggleGroup
            label="Theme"
            value={v}
            onValueChange={set}
            options={["moss", "ember", "ink", "bone"].map((t) => ({
              value: t,
              label: t[0].toUpperCase() + t.slice(1),
            }))}
          />
        </div>
      )}
    </SelectState>
  ),

  advertisement: (
    <Advertisement
      sponsor="Leaf & Co"
      title="Single-estate tea from Munnar"
      body="Picked this month and shipped in tins you can refill."
      cta="See the teas"
      href="/components/table"
      image={<img src={art[4]} alt="" />}
    />
  ),

  timeline: (
    <Timeline
      label="Order 2041"
      className="max-w-md"
      items={[
        { id: "1", title: "Order placed", time: "Mon, 9:12", icon: <TbCheck />, tone: "success" },
        { id: "2", title: "Packed in Coimbatore", time: "Mon, 15:40", icon: <TbPackage />, tone: "success" },
        {
          id: "3",
          title: "Delayed by rain",
          time: "Tue, 7:05",
          icon: <TbAlertTriangle />,
          tone: "warning",
          children: "The road through Salem was closed for three hours.",
        },
        { id: "4", title: "Out for delivery", time: "Today", icon: <TbTruckDelivery /> },
        { id: "5", title: "Delivered", icon: <TbHome /> },
      ]}
    />
  ),

  "stat-card": (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <StatCard
        label="Revenue"
        value="₹4,20,000"
        change={12.4}
        since="last month"
        icon={<TbCurrencyRupee />}
        points={[31, 28, 34, 33, 38, 36, 42, 40, 47]}
      />
      <StatCard
        label="Refunds"
        value="38"
        change={9}
        goodWhen="down"
        since="last month"
        icon={<TbCreditCard />}
        points={[30, 28, 31, 27, 29, 33, 31, 36, 38]}
      />
    </div>
  ),

  "activity-heatmap": <ActivityHeatmap counts={counts} />,

  "event-calendar": <EventCalendar events={EVENTS} onEventClick={(e) => toast({ title: e.title })} />,

  "image-comparison": <ImageComparison before={art[0]} after={art[4]} className="max-w-xl" />,

  "comment-thread": <CommentDemo />,

  "gantt-chart": (
    <GanttChart
      label="Website plan"
      today="2026-03-11"
      onTaskClick={(t) => toast({ title: t.label, description: `${t.progress ?? 0}% done` })}
      tasks={[
        { id: "1", label: "Interviews", start: "2026-03-02", end: "2026-03-06", progress: 100, group: "Research" },
        { id: "2", label: "Site map", start: "2026-03-05", end: "2026-03-10", progress: 100, group: "Research" },
        { id: "3", label: "Page designs", start: "2026-03-09", end: "2026-03-18", progress: 40, group: "Design" },
        { id: "4", label: "Build", start: "2026-03-13", end: "2026-03-27", progress: 5, group: "Build" },
        { id: "5", label: "Write content", start: "2026-03-16", end: "2026-03-25", progress: 0, group: "Design" },
        { id: "6", label: "Launch", start: "2026-03-30", end: "2026-03-31", progress: 0, group: "Build" },
      ]}
    />
  ),

  "org-chart": (
    <OrgChart
      onSelect={(p) => toast({ title: p.name, description: p.role })}
      defaultClosed={["dev"]}
      root={{
        id: "asha",
        name: "Asha Menon",
        role: "Managing director",
        reports: [
          {
            id: "priya",
            name: "Priya Raman",
            role: "Head of design",
            reports: [
              { id: "mei", name: "Mei Lin", role: "Product designer" },
              { id: "omar", name: "Omar Sheikh", role: "Researcher" },
            ],
          },
          {
            id: "dev",
            name: "Dev Pillai",
            role: "Head of engineering",
            reports: [
              { id: "karthik", name: "Karthik Iyer", role: "Web" },
              { id: "fatima", name: "Fatima Khan", role: "Platform" },
              { id: "joseph", name: "Joseph Mathew", role: "Mobile" },
            ],
          },
        ],
      }}
    />
  ),

  "funnel-chart": (
    <FunnelChart
      className="max-w-xl"
      title="Orders this week"
      steps={[
        { label: "Opened a product", value: 18400 },
        { label: "Added to cart", value: 6250 },
        { label: "Started checkout", value: 3980 },
        { label: "Paid", value: 3120 },
      ]}
    />
  ),

  gauge: <GaugeDemo />,

  "donut-chart": (
    <DonutChart
      className="max-w-xl"
      title="Orders by city"
      total="orders"
      data={[
        { label: "Chennai", value: 1840 },
        { label: "Bengaluru", value: 1420 },
        { label: "Hyderabad", value: 960 },
        { label: "Kochi", value: 610 },
        { label: "Pune", value: 430 },
      ]}
    />
  ),

  "radar-chart": (
    <RadarChart
      title="Phone reviews"
      max={10}
      axes={["Camera", "Battery", "Screen", "Speed", "Sound", "Weight"]}
      series={[
        { label: "Model A", values: [9, 6, 8, 9, 7, 5] },
        { label: "Model B", values: [6, 9, 7, 6, 8, 8] },
      ]}
    />
  ),

  treemap: (
    <Treemap
      title="Storage used"
      format={(n) => `${n} GB`}
      onSelect={(i) => toast({ title: i.label, description: `${i.value} GB` })}
      items={[
        { id: "photos", label: "Photos", value: 86 },
        { id: "video", label: "Video", value: 64 },
        { id: "apps", label: "Apps", value: 38 },
        { id: "music", label: "Music", value: 21 },
        { id: "mail", label: "Mail", value: 14 },
        { id: "docs", label: "Documents", value: 9 },
        { id: "backups", label: "Backups", value: 27 },
        { id: "other", label: "Other", value: 4 },
      ]}
    />
  ),

  "json-viewer": (
    <JsonViewer
      className="max-w-xl"
      data={{
        id: "ord_2041",
        paid: true,
        total: 1249.5,
        coupon: null,
        customer: { name: "Priya Raman", city: "Chennai", tags: ["repeat", "newsletter"] },
        items: [
          { sku: "MUG-01", quantity: 2, options: { color: "Indigo", "gift-wrap": false } },
          { sku: "TEE-14", quantity: 1, options: { size: "M" } },
        ],
        notes: [],
      }}
    />
  ),

  "pricing-table": (
    <PricingTable
      onChoose={(id, period) => toast({ title: `Chose ${id}, paid ${period}` })}
      plans={[
        {
          id: "solo",
          name: "Solo",
          note: "For one person",
          monthly: 0,
          action: "Start for free",
          features: [{ label: "3 projects" }, { label: "1 GB of files" }, { label: "Shared editing", included: false }],
        },
        {
          id: "team",
          name: "Team",
          note: "For up to 20 people",
          monthly: 799,
          yearly: 639,
          tag: "Popular",
          features: [{ label: "Unlimited projects" }, { label: "100 GB of files" }, { label: "Shared editing" }],
        },
        {
          id: "studio",
          name: "Studio",
          note: "For several teams",
          monthly: 2499,
          yearly: 1999,
          features: [{ label: "Everything in Team" }, { label: "1 TB of files" }, { label: "Sign-in with your company account" }],
        },
      ]}
    />
  ),

  "audio-player": <AudioPlayerDemo />,

  equation: <EquationDemo />,

  "function-plot": <FunctionPlotDemo />,

  countdown: <CountdownDemo />,

  spreadsheet: (
    <Spreadsheet
      label="Trip budget"
      cols={4}
      rows={7}
      defaultCells={{
        A1: "Item",
        B1: "Price",
        C1: "Days",
        D1: "Total",
        A2: "Room",
        B2: "2400",
        C2: "3",
        D2: "=B2*C2",
        A3: "Food",
        B3: "900",
        C3: "3",
        D3: "=B3*C3",
        A4: "Train",
        B4: "1150",
        C4: "2",
        D4: "=B4*C4",
        A6: "Everything",
        D6: "=SUM(D2:D4)",
      }}
    />
  ),

  "uptime-bars": (
    <div className="grid w-full max-w-2xl gap-6">
      <UptimeBars name="Website" days={service({ 23: ["degraded", "Slow pages for 40 minutes"] })} />
      <UptimeBars
        name="Payments"
        days={service({
          41: ["down", "No payments for 2 hours"],
          40: ["degraded", "Some payments took longer"],
          8: ["degraded", "UPI was slow at one bank"],
        })}
      />
      <UptimeBars name="Email" days={service({ 59: ["unknown"], 58: ["unknown"], 57: ["unknown"], 0: ["degraded", "Email is arriving late"] })} />
    </div>
  ),
};

export default demos;
