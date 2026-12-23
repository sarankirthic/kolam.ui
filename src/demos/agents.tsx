import { type ReactNode, useEffect, useState } from "react";
import { TbRefresh } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { ChatHistory } from "@/components/ui/kolam/chat-history";
import { ChatInput } from "@/components/ui/kolam/chat-input";
import { CodeBlock } from "@/components/ui/kolam/code-block";
import { Message } from "@/components/ui/kolam/message";
import { PlanCard } from "@/components/ui/kolam/plan-card";
import { QuestionCard } from "@/components/ui/kolam/question-card";
import { ReasoningSteps } from "@/components/ui/kolam/reasoning-steps";
import { TaskList, type AgentTask } from "@/components/ui/kolam/task-list";
import { toast } from "@/components/ui/kolam/toast";
import { TraceWaterfall } from "@/components/ui/kolam/trace-waterfall";
import WorkflowDemo from "./workflow-demo";

const ago = (d: number) => new Date(Date.now() - d * 864e5).toISOString();

function ReasonDemo() {
  const all = [
    { title: "Reading the failing test", detail: "The timezone is missing from the expected value." },
    { title: "Checking how dates are stored", detail: "The database keeps UTC; the page formats in local time." },
    { title: "Found the mismatch", detail: "The export skips the conversion step." },
  ];
  const [n, setN] = useState(1);
  useEffect(() => {
    if (n > 3) return;
    const t = setTimeout(() => setN(n + 1), 1800);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <div className="grid w-full gap-3">
      <ReasoningSteps steps={all.slice(0, Math.min(n, 3))} thinking={n <= 3} seconds={6} />
      <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setN(1)}>
        <TbRefresh />
        Play again
      </Button>
    </div>
  );
}

function TaskDemo() {
  const names = ["Copy the schema", "Customers", "Invoices", "Refunds", "Switch traffic"];
  const [n, setN] = useState(1);
  const [failed, setFailed] = useState(true);
  useEffect(() => {
    if (n > 4 || (n === 3 && failed)) return;
    const t = setTimeout(() => setN(n + 1), 1900);
    return () => clearTimeout(t);
  }, [n, failed]);
  const status = (i: number): AgentTask["status"] =>
    i < n ? "done" : i > n ? "pending" : i === 3 && failed ? "failed" : "running";
  const task = (i: number): AgentTask => ({
    id: String(i),
    title: names[i],
    status: status(i),
    note: i === 3 && status(3) === "failed" ? "Column currency is missing" : undefined,
  });
  const group: AgentTask = {
    id: "g",
    title: "Move the data",
    status: n > 3 ? "done" : n > 0 ? "running" : "pending",
    children: [task(1), task(2), task(3)],
  };
  return (
    <TaskList
      className="max-w-lg"
      title="Migrate the billing service"
      onRetry={() => {
        setFailed(false);
      }}
      tasks={[task(0), group, task(4)]}
    />
  );
}

const demos: Record<string, ReactNode> = {
  "trace-waterfall": (
    <TraceWaterfall
      title="Answer a refund question"
      spans={[
        { id: "1", name: "Support agent", kind: "agent", start: 0, end: 4820 },
        {
          id: "2",
          parent: "1",
          name: "Plan",
          kind: "model",
          start: 40,
          end: 910,
          meta: { Input: "1,204 tokens", Output: "96 tokens" },
        },
        { id: "3", parent: "1", name: "Look up order", kind: "tool", start: 930, end: 2260 },
        { id: "4", parent: "3", name: "orders.select", kind: "data", start: 980, end: 1240 },
        {
          id: "5",
          parent: "3",
          name: "payments.fetch",
          kind: "data",
          start: 1260,
          end: 2230,
          error: "Timed out once, then succeeded",
        },
        {
          id: "6",
          parent: "1",
          name: "Write reply",
          kind: "model",
          start: 2290,
          end: 4780,
          meta: { Input: "2,871 tokens", Output: "312 tokens" },
        },
      ]}
    />
  ),

  "task-list": <TaskDemo />,

  "workflow-queue": <WorkflowDemo />,

  "plan-card": (
    <PlanCard
      title="Add export to CSV"
      summary="Touches 3 files and adds 1 test"
      steps={[
        "Add an export button to the reports page",
        "Stream rows from the reports endpoint",
        "Test with an empty report",
      ]}
      onApprove={() => toast({ title: "Plan approved", tone: "success" })}
    />
  ),

  "question-card": (
    <QuestionCard
      className="max-w-lg"
      questions={[
        {
          id: "db",
          question: "Which database should I use?",
          options: [
            { value: "pg", label: "Postgres", description: "Already runs in your project" },
            { value: "sqlite", label: "SQLite", description: "One file, no server" },
          ],
          allowOther: true,
        },
        {
          id: "env",
          question: "Where will this run?",
          multiple: true,
          options: [
            { value: "local", label: "My machine" },
            { value: "stage", label: "Staging" },
            { value: "prod", label: "Production" },
          ],
        },
      ]}
    />
  ),

  "reasoning-steps": <ReasonDemo />,

  "chat-history": (
    <ChatHistory
      active="1"
      chats={[
        { id: "0", title: "Launch checklist", updated: ago(12), pinned: true },
        { id: "1", title: "Fix the timezone bug", updated: ago(0) },
        { id: "2", title: "Names for the new service", updated: ago(1) },
        { id: "3", title: "Explain row-level security", updated: ago(4) },
        { id: "4", title: "Trip to Kochi", updated: ago(30) },
      ]}
    />
  ),

  message: (
    <div className="grid w-full gap-5">
      <Message from="user">Why does the export show the wrong day?</Message>
      <Message
        from="assistant"
        name="Assistant"
        time="10:42"
        copyText="The export writes UTC."
        onRetry={() => toast("Trying again")}
        onFeedback={() => {}}
      >
        <p>The export writes UTC, while the page shows local time. Anything before 05:30 lands on the day before.</p>
        <CodeBlock code={'formatInTimeZone(row.date, "Asia/Kolkata", "yyyy-MM-dd")'} lines={false} title="Fix" />
      </Message>
    </div>
  ),

  "chat-input": (
    <ChatInput
      models={[
        { value: "fast", label: "Fast" },
        { value: "deep", label: "Thorough" },
      ]}
      onSend={(t) => toast({ title: "Sent", description: t })}
    />
  ),
};

export default demos;
