import { useCallback, useEffect, useRef, useState } from "react";
import { TbArrowBackUp, TbCheck, TbCopy, TbLink, TbPlayerPlay, TbRefresh } from "react-icons/tb";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { IconButton } from "@/components/icon-button";
import { Button } from "@/components/ui/kolam/button";
import { Combobox } from "@/components/ui/kolam/combobox";
import { Resizable } from "@/components/ui/kolam/resizable";
import { toast, Toaster } from "@/components/ui/kolam/toast";
import { type Details, entries, fileName, loadDetails, playgroundTo } from "@/demos/catalog";
import { Logo } from "@/layout/Logo";
import { useSoundChoice } from "@/layout/sound-setting";
import { ThemeToggle, useTheme } from "@/layout/theme";
import { useCopy } from "@/lib/kolam/utils";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { Editor } from "@/playground/Editor";
import { originalOf, pack, readFork, saveFork, unpack } from "@/playground/forks";
import type { FromFrame, ToFrame } from "@/playground/messages";
import { DEMO, type Files, sources } from "@/playground/sources";

const options = entries.map((e) => ({ value: e.id, label: e.name, hint: e.group.name }));
const SHARED = "#code=";

export default function PlaygroundPage() {
  const { id = "" } = useParams();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const entry = entries.find((e) => e.id === id);
  const link = hash.startsWith(SHARED) ? hash.slice(SHARED.length) : null;
  const key = `${id}${hash}`;
  const [found, setFound] = useState<{ key: string; details: Details; shared: Files | null }>();

  useEffect(() => {
    document.title = entry ? `${entry.name} playground | Kolam UI` : "Kolam UI";
  }, [entry]);

  useEffect(() => {
    if (!entry) return;
    let stale = false;
    const shared = link
      ? unpack(id, link).catch(() => {
          if (!stale) toast({ title: "This link is damaged", description: "Showing your own version.", tone: "error" });
          return null;
        })
      : null;
    void Promise.all([loadDetails(id), shared]).then(([details, files]) => {
      if (!stale) setFound({ key, details, shared: files });
    });
    return () => {
      stale = true;
    };
  }, [entry, id, link, key]);

  if (!entry) return <Navigate to={playgroundTo(entries[0].id)} replace />;
  return (
    <main className="flex h-dvh flex-col">
      <h1 className="sr-only">{entry.name} playground</h1>
      {found?.key === key && (
        <Workspace
          key={key}
          id={id}
          details={found.details}
          shared={found.shared}
          onPick={(next) => navigate(playgroundTo(next))}
        />
      )}
      <Toaster />
    </main>
  );
}

/* Set while code starts and removed once it has. If it is still there on the next visit, the code froze the page. */
const STARTING = "playground-starting";
const starting = {
  get: () => {
    try {
      return localStorage.getItem(STARTING);
    } catch {
      return null;
    }
  },
  set: (id: string | null) => {
    try {
      if (id) localStorage.setItem(STARTING, id);
      else localStorage.removeItem(STARTING);
    } catch {
      /* storage is blocked */
    }
  },
};

function Workspace({
  id,
  details,
  shared,
  onPick,
}: {
  id: string;
  details: Details;
  shared: Files | null;
  onPick: (id: string) => void;
}) {
  const [edits, setEdits] = useState<Files>(() => shared ?? readFork(id));
  const [file, setFile] = useState(DEMO);
  const [epoch, setEpoch] = useState(0);
  // Someone else's code, and code that froze last time, wait for a click.
  const [held, setHeld] = useState<"shared" | "froze" | null>(() =>
    shared ? "shared" : starting.get() === id && Object.keys(edits).length ? "froze" : null,
  );
  const [copied, copy] = useCopy();
  const [linked, copyLink] = useCopy();
  const narrow = useNarrow();
  const main = details.files.find((f) => f.endsWith(`/${fileName(id)}`));
  const files = [DEMO, main, ...details.files.filter((f) => f !== main)].filter(
    (f): f is string => f === DEMO || (!!f && f in sources),
  );
  const codeOf = (path: string) => edits[path] ?? originalOf(id, path);
  const changed = Object.keys(edits).length > 0;

  const keep = (next: Files) => {
    setEdits(next);
    if (!shared && !saveFork(id, next))
      toast({ title: "Your changes are not being saved", description: "The browser's storage is full or blocked." });
  };
  const onChange = (path: string, code: string) => {
    const next = { ...edits, [path]: code };
    if (code === originalOf(id, path)) delete next[path];
    keep(next);
  };
  const reset = () => {
    const before = edits;
    const put = (next: Files) => {
      keep(next);
      setEpoch((n) => n + 1);
    };
    put({});
    toast({ title: "Back to the original", action: { label: "Undo", onClick: () => put(before) } });
  };
  const share = async () => {
    const url = new URL(window.location.href);
    url.hash = changed ? `${SHARED.slice(1)}${await pack(edits)}` : "";
    await copyLink(url.href);
  };
  const saveShared = () => {
    const mine = readFork(id);
    if (!saveFork(id, edits)) return void toast({ title: "Could not save this fork", tone: "error" });
    onPick(id);
    if (Object.keys(mine).length)
      toast({
        title: "Replaced your earlier fork",
        action: {
          label: "Undo",
          onClick: () => {
            saveFork(id, mine);
            window.location.reload();
          },
        },
      });
  };

  return (
    <>
      <header className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-1 gap-y-2 border-b border-border px-3 py-1.5">
        <Logo className="me-2 max-sm:text-[0px] max-sm:gap-0" />
        <Combobox
          label="Component"
          options={options}
          value={id}
          onValueChange={(next) => next !== id && onPick(next)}
          className="me-auto w-52"
        />
        <IconButton label="Reset to the original" onClick={() => changed && reset()} className={cn(!changed && "opacity-40")}>
          <TbArrowBackUp />
        </IconButton>
        <IconButton sound="copy" label={copied ? "Copied" : "Copy this file"} onClick={() => void copy(codeOf(file))}>
          <Swap id={copied}>{copied ? <TbCheck className="text-success" /> : <TbCopy />}</Swap>
        </IconButton>
        <ThemeToggle />
        <Button data-sound="copy" variant="secondary" size="sm" className="ms-1" onClick={() => void share()}>
          {linked ? <TbCheck /> : <TbLink />}
          {linked ? "Link copied" : "Share"}
        </Button>
      </header>
      {shared && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-highlight/15 px-3 py-1.5 text-[13px]">
          <p>Someone shared this code with you. It is not saved unless you keep it.</p>
          <Button size="sm" variant="outline" onClick={saveShared}>
            Keep as my fork
          </Button>
        </div>
      )}
      <Resizable
        label="Resize code and preview"
        vertical={narrow}
        className="min-h-0 flex-1 rounded-none bg-transparent shadow-none"
        first={
          <div className="flex h-full flex-col">
            <div
              role="tablist"
              aria-label="Files"
              className="flex h-10 shrink-0 items-center gap-0.5 overflow-x-auto border-b border-border px-1.5 [scrollbar-width:none]"
            >
              {files.map((path) => (
                <button
                  key={path}
                  type="button"
                  role="tab"
                  title={path}
                  aria-selected={path === file}
                  onClick={() => setFile(path)}
                  className={cn(
                    "flex h-7 shrink-0 items-center gap-1.5 rounded-sm px-2.5 text-[13px] transition-colors duration-150",
                    path === file ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {path.split("/").pop()}
                  {path in edits && (
                    <span className="size-1.5 rounded-full bg-highlight">
                      <span className="sr-only">Changed</span>
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1">
              <Editor key={epoch} path={file} code={codeOf(file)} onChange={onChange} />
            </div>
          </div>
        }
        second={
          held ? (
            <div className="grid h-full place-content-center justify-items-center gap-3 p-6 text-center">
              <p className="max-w-xs text-sm text-muted-foreground">
                {held === "shared"
                  ? "Look through the code first, then run it. It runs in a sandbox, away from the rest of this site."
                  : "This code did not finish starting last time. Fix it first, or run it again."}
              </p>
              <Button onClick={() => setHeld(null)}>
                <TbPlayerPlay />
                Run
              </Button>
            </div>
          ) : (
            <Preview id={id} demo={codeOf(DEMO)} edits={edits} />
          )
        }
      />
    </>
  );
}

/** Runs the code in a frame with an origin of its own, a moment after the last change. */
function Preview({ id, demo, edits }: { id: string; demo: string; edits: Files }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const request = useRef(0);
  const [turn, setTurn] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { theme } = useTheme();
  const { choice } = useSoundChoice();
  const dark = theme === "dark";
  const look = useRef({ dark, sound: choice });
  const first = useRef(true);

  // A sandboxed frame has no origin to name, so "*" is the only target. Nothing private is sent.
  const send = useCallback((message: ToFrame) => frame.current?.contentWindow?.postMessage(message, "*"), []);

  useEffect(() => {
    const onMessage = (e: MessageEvent<FromFrame>) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      if (e.data.type === "ready") {
        first.current = true;
        return setReady(true);
      }
      if (e.data.id !== request.current) return;
      starting.set(null);
      setError(e.data.type === "error" ? String(e.data.message) : null);
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      starting.set(null);
    };
  }, []);

  useEffect(() => {
    look.current = { dark, sound: choice };
    send({ type: "theme", dark });
  }, [dark, choice, send]);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(
      () => {
        first.current = false;
        starting.set(id);
        send({ type: "run", id: ++request.current, demo, edits, ...look.current });
      },
      first.current ? 0 : 400,
    );
    return () => window.clearTimeout(timer);
  }, [ready, turn, id, demo, edits, send]);

  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-0 flex-1">
        <iframe
          key={turn}
          ref={frame}
          title="Preview"
          src={`${import.meta.env.BASE_URL}playground-frame.html`}
          // Never add allow-same-origin: shared code could then read this site's storage.
          sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"
          allow="clipboard-write *; fullscreen *; autoplay *"
          className="size-full"
        />
        <IconButton
          label="Restart the preview"
          className="absolute end-2 top-2 bg-background/70"
          onClick={() => {
            setReady(false);
            setError(null);
            setTurn(turn + 1);
          }}
        >
          <TbRefresh />
        </IconButton>
      </div>
      {error && (
        <pre
          role="alert"
          className="max-h-40 shrink-0 overflow-auto border-t border-border bg-destructive/10 px-3 py-2 font-mono text-[13px] whitespace-pre-wrap text-destructive"
        >
          {error}
        </pre>
      )}
    </div>
  );
}

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia("(max-width: 63.99rem)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 63.99rem)");
    const sync = () => setNarrow(query.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return narrow;
}
