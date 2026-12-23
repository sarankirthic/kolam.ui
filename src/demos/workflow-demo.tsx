import { useEffect, useRef, useState } from "react";
import { TbGitBranch, TbRocket } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { WorkflowQueue, type WorkflowRun, type WorkflowStatus } from "@/components/ui/kolam/workflow-queue";
import { ColorDots } from "./shared";

const now = () =>
  new Date().toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function WorkflowDemo() {
  const [mode, setMode] = useState("samples");
  const [color, setColor] = useState("#ff5e1f");
  const [runs, setRuns] = useState<WorkflowRun[]>(() => [{ id: "1", name: "v1.0.1", time: now(), status: "deployed" }]);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const deploy = (end: WorkflowStatus) => {
    const id = String(Number(runs[0].id) + 1);
    const later = (ms: number, status: WorkflowStatus) =>
      timers.current.push(
        window.setTimeout(() => setRuns((all) => all.map((r) => (r.id === id ? { ...r, status } : r))), ms),
      );
    setRuns([{ id, name: `v1.0.${id}`, time: now(), status: "queued" }, ...runs]);
    later(1200, "building");
    later(3400, end);
  };
  return (
    <div className="grid w-full max-w-2xl gap-8">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <ToggleGroup
          label="Rows"
          value={[mode]}
          onValueChange={([v]) => setMode(v)}
          options={[
            { value: "samples", label: "Runs by itself" },
            { value: "own", label: "Your data" },
          ]}
        />
        <ColorDots value={color} onChange={setColor} />
      </div>
      <div className="min-h-60">
        <WorkflowQueue
          key={mode}
          runs={mode === "own" ? runs : undefined}
          icon={<TbRocket />}
          badge={<TbGitBranch />}
          color={color}
          fade={mode === "samples"}
        />
      </div>
      {mode === "own" && (
        <div className="flex justify-center gap-3">
          <Button size="sm" onClick={() => deploy("deployed")}>
            Deploy
          </Button>
          <Button size="sm" variant="outline" onClick={() => deploy("failed")}>
            Deploy one that fails
          </Button>
        </div>
      )}
    </div>
  );
}
