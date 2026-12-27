import { type ReactNode, useEffect, useState } from "react";
import { TbInbox, TbRefresh, TbConfetti, TbAlertTriangle } from "react-icons/tb";
import { UploadQueue, type Upload } from "@/components/ui/kolam/upload-queue";
import { ProgressRing } from "@/components/ui/kolam/progress-ring";
import { Banner } from "@/components/ui/kolam/banner";
import { Alert } from "@/components/ui/kolam/alert";
import { Avatar } from "@/components/ui/kolam/avatar";
import { Button } from "@/components/ui/kolam/button";
import { Card } from "@/components/ui/kolam/card";
import { Empty } from "@/components/ui/kolam/empty";
import { Progress } from "@/components/ui/kolam/progress";
import { Skeleton } from "@/components/ui/kolam/skeleton";
import { Spinner } from "@/components/ui/kolam/spinner";
import { Row } from "./shared";

function SkeletonDemo() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) return;
    const t = setTimeout(() => setReady(true), 2600);
    return () => clearTimeout(t);
  }, [ready]);
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Card>
        {ready ? (
          <div className="stagger flex items-center gap-4">
            <Avatar name="Priya Raman" size={48} status="online" />
            <div>
              <p className="font-semibold">Priya Raman</p>
              <p className="text-sm text-muted-foreground">Leads design at Neem Labs</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Skeleton className="size-12 rounded-full" />
            <div className="grid flex-1 gap-2.5">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3.5 w-3/4" />
            </div>
          </div>
        )}
      </Card>
      <Button variant="ghost" size="sm" className="justify-self-center" onClick={() => setReady(false)}>
        <TbRefresh />
        Load again
      </Button>
    </div>
  );
}

function ProgressDemo() {
  const [v, setV] = useState(40);
  return (
    <div className="grid w-full max-w-md gap-5">
      <Progress label="Uploading photos" value={v} />
      <Progress label="Looking for updates" />
      <Row>
        <Button size="sm" variant="outline" onClick={() => setV(Math.max(0, v - 15))}>
          Less
        </Button>
        <Button size="sm" variant="outline" onClick={() => setV(Math.min(100, v + 15))}>
          More
        </Button>
      </Row>
    </div>
  );
}

function BannerDemo() {
  const [round, setRound] = useState(0);
  return (
    <div className="grid w-full gap-5">
      <div key={round} className="grid gap-3 overflow-hidden rounded-lg">
        <Banner icon={<TbConfetti />} action={<a href="/components/kolam-pattern">Take a look</a>}>
          Kolam patterns are here
        </Banner>
        <Banner tone="warning" icon={<TbAlertTriangle />}>
          Payments will be down on Sunday from 2:00 to 3:00
        </Banner>
      </div>
      <Button variant="outline" size="sm" className="justify-self-center" onClick={() => setRound(round + 1)}>
        <TbRefresh />
        Bring them back
      </Button>
    </div>
  );
}

function RingDemo() {
  const [v, setV] = useState(35);
  return (
    <div className="grid justify-items-center gap-7">
      <Row className="justify-center gap-8">
        <ProgressRing label="Profile" value={v} size={104} />
        <ProgressRing label="Steps today" value={v} size={72} color="var(--chart-3)" />
        <ProgressRing label="Lessons" value={Math.round(v / 10)} max={10} size={56} thickness={10} color="var(--chart-1)">
          {Math.round(v / 10)}
        </ProgressRing>
      </Row>
      <Row>
        <Button size="sm" variant="outline" onClick={() => setV(Math.max(0, v - 15))}>
          Less
        </Button>
        <Button size="sm" variant="outline" onClick={() => setV(Math.min(100, v + 15))}>
          More
        </Button>
      </Row>
    </div>
  );
}

const FILES: Upload[] = [
  { id: "1", name: "floor-plan.pdf", size: 2_400_000, status: "uploading", progress: 30 },
  { id: "2", name: "front-door.jpg", size: 5_800_000, status: "uploading", progress: 5 },
  { id: "3", name: "site-walkthrough.mov", size: 912_000_000, status: "failed", error: "Larger than the 500 MB limit" },
  { id: "4", name: "materials.xlsx", size: 48_000, status: "waiting" },
];
function UploadDemo() {
  const [files, setFiles] = useState(FILES);
  const left = files.some((f) => f.status === "uploading" || f.status === "waiting");
  useEffect(() => {
    if (!left) return;
    const t = setInterval(
      () =>
        setFiles((list) => {
          const busy = list.filter((f) => f.status === "uploading").length;
          return list.map((f) => {
            if (f.status === "waiting" && busy < 2) return { ...f, status: "uploading", progress: 0 };
            if (f.status !== "uploading") return f;
            const progress = (f.progress ?? 0) + 9;
            return progress >= 100 ? { ...f, status: "done" } : { ...f, progress };
          });
        }),
      450,
    );
    return () => clearInterval(t);
  }, [left]);
  return (
    <div className="grid w-full justify-items-center gap-5">
      <UploadQueue
        uploads={files}
        onRetry={(id) => setFiles(files.map((f) => (f.id === id ? { ...f, status: "waiting", error: undefined } : f)))}
        onCancel={(id) => setFiles(files.filter((f) => f.id !== id))}
      />
      <Button variant="ghost" size="sm" onClick={() => setFiles(FILES)}>
        <TbRefresh />
        Start again
      </Button>
    </div>
  );
}

const demos: Record<string, ReactNode> = {
  alert: (
    <div className="grid w-full max-w-xl gap-3">
      <Alert title="Backups run at 2 am">Files stay available while this happens.</Alert>
      <Alert tone="success" title="Domain connected" />
      <Alert
        tone="warning"
        title="Storage is almost full"
        action={
          <Button size="sm" variant="outline">
            Free up space
          </Button>
        }
      >
        1.2 GB left of 50 GB.
      </Alert>
      <Alert tone="error" title="Payment failed">
        Your bank declined the card. Try another one.
      </Alert>
    </div>
  ),

  progress: <ProgressDemo />,

  spinner: (
    <Row className="gap-6 text-primary">
      <Spinner size={16} />
      <Spinner size={24} />
      <Spinner size={36} />
    </Row>
  ),

  skeleton: <SkeletonDemo />,

  empty: (
    <Empty
      icon={<TbInbox />}
      title="No messages yet"
      description="Messages from clients land here. Share your address to get the first one."
      action={<Button size="sm">Copy address</Button>}
    />
  ),

  banner: <BannerDemo />,

  "progress-ring": <RingDemo />,

  "upload-queue": <UploadDemo />,
};

export default demos;
