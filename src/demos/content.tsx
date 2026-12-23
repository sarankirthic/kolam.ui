import { lazy, type ReactNode, useEffect, useState } from "react";
import { TbBell, TbChevronRight, TbCreditCard } from "react-icons/tb";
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

const demos: Record<string, ReactNode> = {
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
};

export default demos;
