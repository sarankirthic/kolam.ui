import { type ReactNode, useEffect, useState } from "react";
import { TbRefresh, TbFileSearch, TbTerminal2, TbBolt, TbBrain, TbFeather, TbCalendar, TbChartBar, TbMail, TbPlane, TbBook, TbCode } from "react-icons/tb";
import { ResponseCompare } from "@/components/ui/kolam/response-compare";
import { PromptSuggestions } from "@/components/ui/kolam/prompt-suggestions";
import { ToolCall, type ToolStatus } from "@/components/ui/kolam/tool-call";
import { ApprovalCard } from "@/components/ui/kolam/approval-card";
import { DiffViewer } from "@/components/ui/kolam/diff-viewer";
import { Terminal, type TerminalLine } from "@/components/ui/kolam/terminal";
import { ModelPicker } from "@/components/ui/kolam/model-picker";
import { ContextMeter } from "@/components/ui/kolam/context-meter";
import { VoiceMode, type VoiceState } from "@/components/ui/kolam/voice-mode";
import { ArtifactPanel } from "@/components/ui/kolam/artifact-panel";
import { Slider } from "@/components/ui/kolam/slider";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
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

function ToolCallDemo() {
  const [status, setStatus] = useState<ToolStatus>("failed");
  useEffect(() => {
    if (status !== "running") return;
    const t = setTimeout(() => setStatus("done"), 1800);
    return () => clearTimeout(t);
  }, [status]);
  return (
    <div className="grid w-full gap-3">
      <ToolCall
        name="search_files"
        summary="Found 3 files that format dates"
        icon={<TbFileSearch />}
        status="done"
        ms={240}
        input={{ query: "formatDate", folder: "src" }}
        output={["src/export.ts", "src/lib/date.ts", "src/pages/Invoice.tsx"]}
        defaultOpen
      />
      <ToolCall
        name="run_tests"
        summary="Invoice tests"
        icon={<TbTerminal2 />}
        status={status}
        ms={status === "done" ? 1800 : 30000}
        input="npm test -- invoice"
        output={status === "done" ? "12 passed" : undefined}
        error="Stopped after 30 seconds"
        onRetry={() => setStatus("running")}
      />
    </div>
  );
}

function ApprovalDemo() {
  const [round, setRound] = useState(0);
  return (
    <div key={round} className="grid w-full gap-4">
      <ApprovalCard
        title="Run a command"
        reason="To check that the fix works"
        detail="npm test -- invoice"
        allowAlways="npm test in this project"
      />
      <ApprovalCard
        risk="high"
        title="Email 240 customers"
        reason="To tell them about the wrong invoices"
        facts={[
          { label: "Subject", value: "A correction to your March invoice" },
          { label: "From", value: "billing@example.com" },
        ]}
      />
      <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setRound(round + 1)}>
        <TbRefresh />
        Ask again
      </Button>
    </div>
  );
}

const OLD_CODE = `import { format } from "./date";

const columns = ["Number", "Client", "Date"];

export function exportInvoices(rows) {
  const lines = rows.map((row) => {
    const date = format(row.date);
    return [row.number, row.client, date].join(",");
  });
  return [columns.join(","), ...lines].join("\\n");
}

export function fileName(month) {
  return "invoices-" + month + ".csv";
}`;
const NEW_CODE = OLD_CODE.replace("const date = format(row.date);", "const date = format(row.date, row.timeZone);")
  .replace('import { format } from "./date";', 'import { format } from "./date";\nimport { quote } from "./csv";')
  .replace("[row.number, row.client, date]", "[row.number, quote(row.client), date]");

const SCRIPT: TerminalLine[] = [
  { kind: "command", text: "npm run build" },
  { kind: "dim", text: "vite building for production" },
  { text: "214 modules transformed" },
  { kind: "error", text: "Warning: one file is larger than 500 kB" },
  { kind: "success", text: "Built in 4.04s" },
  { kind: "command", text: "npm test" },
  { text: "12 passed, 0 failed" },
  { kind: "success", text: "All tests passed" },
];
function TerminalDemo() {
  const [n, setN] = useState(1);
  useEffect(() => {
    if (n >= SCRIPT.length) return;
    const t = setTimeout(() => setN(n + 1), 700);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <div className="grid w-full gap-3">
      <Terminal lines={SCRIPT.slice(0, n)} running={n < SCRIPT.length} />
      <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setN(1)}>
        <TbRefresh />
        Play again
      </Button>
    </div>
  );
}

function ContextDemo() {
  const [chat, setChat] = useState(96);
  return (
    <div className="grid w-full max-w-md gap-8">
      <ContextMeter
        limit={200000}
        parts={[
          { label: "Instructions", tokens: 8200 },
          { label: "Tools", tokens: 14500 },
          { label: "Files", tokens: 41000 },
          { label: "Chat", tokens: chat * 1000 },
        ]}
        action={
          <Button size="sm" variant="outline" onClick={() => setChat(12)}>
            Shorten chat
          </Button>
        }
      />
      <Slider label="Chat length" value={chat} onValueChange={setChat} min={0} max={160} format={(n) => `${n}K`} />
    </div>
  );
}

const CAPTIONS: Record<VoiceState, string> = {
  connecting: "",
  listening: "What should I cook with spinach and",
  thinking: "What should I cook with spinach and lentils?",
  speaking: "Try a keerai kootu. It takes about half an hour.",
};
function VoiceDemo() {
  const [state, setState] = useState<VoiceState>("listening");
  const [muted, setMuted] = useState(false);
  return (
    <div className="grid w-full justify-items-center gap-5">
      <VoiceMode
        state={state}
        caption={CAPTIONS[state]}
        muted={muted}
        onMutedChange={setMuted}
        onEnd={() => toast({ title: "Conversation ended" })}
      />
      <ToggleGroup
        label="State"
        value={[state]}
        onValueChange={(v) => v[0] && setState(v[0] as VoiceState)}
        options={[
          { value: "listening", label: "Listening" },
          { value: "thinking", label: "Thinking" },
          { value: "speaking", label: "Speaking" },
        ]}
      />
    </div>
  );
}

const invite = (color: string, size: string) => (
  <div className="grid h-full place-items-center p-6" style={{ background: color }}>
    <div className="text-center text-white">
      <p className={`${size} font-semibold tracking-tight`}>Rooftop dinner</p>
      <p className="mt-2 opacity-85">Saturday at 7, bring a friend</p>
    </div>
  </div>
);
const inviteCode = (color: string, size: number) => `export function Invite() {
  return (
    <div style={{ background: "${color}", color: "white" }}>
      <h1 style={{ fontSize: ${size} }}>Rooftop dinner</h1>
      <p>Saturday at 7, bring a friend</p>
    </div>
  );
}`;

function SuggestionsDemo() {
  const [draft, setDraft] = useState("");
  return (
    <div className="grid w-full max-w-2xl gap-5">
      <PromptSuggestions
        title="Where shall we start?"
        onPick={setDraft}
        suggestions={[
          { title: "Plan my week", prompt: "Look at my calendar and suggest two mornings with no meetings.", icon: <TbCalendar /> },
          { title: "Explain a chart", prompt: "Tell me what changed most in last month's orders, and why it might have.", icon: <TbChartBar /> },
          { title: "Answer an email", prompt: "Write a kind reply that moves the call to Thursday afternoon.", icon: <TbMail /> },
          { title: "Pack for a trip", prompt: "Make a packing list for four rainy days in Munnar.", icon: <TbPlane /> },
          { title: "Learn something", prompt: "Teach me how tides work in five short steps, with one question at the end.", icon: <TbBook /> },
          { title: "Fix my code", prompt: "Find out why this function returns the wrong date after midnight.", icon: <TbCode /> },
        ]}
      />
      <p className="min-h-12 rounded-md bg-field px-4 py-3 text-sm">
        {draft || <span className="text-muted-foreground">Your choice lands here</span>}
      </p>
    </div>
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

  "tool-call": <ToolCallDemo />,

  "approval-card": <ApprovalDemo />,

  "diff-viewer": <DiffViewer title="src/export.ts" before={OLD_CODE} after={NEW_CODE} context={2} />,

  terminal: <TerminalDemo />,

  "model-picker": (
    <ModelPicker
      defaultValue="balanced"
      models={[
        { id: "quick", name: "Quick", note: "Short answers and simple edits", icon: <TbFeather />, speed: 5, depth: 2, context: "200K" },
        { id: "balanced", name: "Balanced", note: "Everyday work", icon: <TbBolt />, badge: "Default", speed: 4, depth: 4, context: "200K" },
        { id: "deep", name: "Deep", note: "Long or difficult problems", icon: <TbBrain />, speed: 2, depth: 5, context: "1M" },
      ]}
    />
  ),

  "context-meter": <ContextDemo />,

  "voice-mode": <VoiceDemo />,

  "artifact-panel": (
    <ArtifactPanel
      title="Dinner invitation"
      kind="Web page"
      versions={[
        { id: "1", note: "First version", preview: invite("#4b3b7a", "text-2xl"), code: inviteCode("#4b3b7a", 24) },
        { id: "2", note: "Bigger title", preview: invite("#4b3b7a", "text-5xl"), code: inviteCode("#4b3b7a", 48) },
        { id: "3", note: "Warmer color", preview: invite("#a63d24", "text-5xl"), code: inviteCode("#a63d24", 48) },
      ]}
      onRestore={(id) => toast({ title: `Version ${id} restored` })}
    />
  ),

  "prompt-suggestions": <SuggestionsDemo />,

  "response-compare": (
    <ResponseCompare
      blind
      answers={[
        {
          id: "a",
          model: "Quick model",
          facts: ["0.8 s", "31 words"],
          content: <p>Tides are the sea rising and falling, mostly because the Moon's gravity pulls on the water. Most coasts see two high tides and two low tides each day.</p>,
        },
        {
          id: "b",
          model: "Careful model",
          facts: ["2.4 s", "39 words"],
          content: <p>The Moon pulls the near side of the Earth more strongly than the far side, which stretches the sea into two bulges. As the Earth turns, a coast passes through both, so high water comes about every 12 hours.</p>,
        },
      ]}
    />
  ),
};

export default demos;
