import { type ReactNode, useEffect, useState } from "react";
import { TbInbox, TbRefresh } from "react-icons/tb";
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
};

export default demos;
