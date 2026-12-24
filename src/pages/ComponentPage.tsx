import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  TbArrowLeft,
  TbArrowRight,
  TbCheck,
  TbCopy,
  TbGitFork,
  TbLayoutSidebarRightCollapse,
  TbLayoutSidebarRightExpand,
  TbTerminal2,
} from "react-icons/tb";
import { Link, useNavigate, useParams } from "react-router";
import { IconButton } from "@/components/icon-button";
import { Spinner } from "@/components/ui/kolam/spinner";
import { Switch } from "@/components/ui/kolam/switch";
import { entries, loadSource, pathTo, playgroundTo } from "@/demos/catalog";
import { DemoView } from "@/demos/DemoView";
import { useSaved, useSidebar } from "@/layout/sidebar";
import { SoundMenu } from "@/layout/sound-setting";
import { ThemeToggle } from "@/layout/theme";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useCopy } from "@/lib/kolam/utils";
import { CodePanel } from "./component/CodePanel";
import { DetailsPanel } from "./component/DetailsPanel";
import { Inspector } from "./component/Inspector";
import { NotFoundPage } from "./NotFoundPage";

const loading = (
  <span className="animate-[fade_.2s_.3s_backwards] text-muted-foreground">
    <Spinner size={22} />
  </span>
);

export function ComponentPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const sidebar = useSidebar();
  const stage = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [inspect, setInspect] = useState(false);
  const [codeOpen, setCodeOpen] = useSaved<boolean>("code", true);
  const [detailsOpen, setDetailsOpen] = useSaved<boolean>("details", true);
  const [copied, copy] = useCopy();
  const index = entries.findIndex((e) => e.id === id);
  const entry = entries[index];
  const stopInspecting = useCallback(() => setInspect(false), []);

  useEffect(() => {
    document.title = entry ? `${entry.name} | Kolam UI` : "Kolam UI";
    return () => {
      document.title = "Kolam UI";
    };
  }, [entry]);

  if (!entry) return <NotFoundPage />;
  const near = (step: number) => entries[(index + step + entries.length) % entries.length];

  return (
    <main className="lg:flex lg:h-dvh">
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          className={cn(
            "flex h-12 shrink-0 items-center gap-0.5 px-3 transition-[padding] duration-260 ease-glide",
            !sidebar.open && "lg:ps-13",
          )}
        >
          <Switch
            label="Inspect"
            checked={inspect}
            onCheckedChange={setInspect}
            className="me-auto text-[13px] [&>span]:font-normal [&>span]:text-muted-foreground"
          />
          <h1 className="sr-only">{entry.name}</h1>
          <Link
            to={playgroundTo(id)}
            target="_blank"
            aria-label={`Fork ${entry.name} and edit it in a new tab`}
            className="me-1 flex h-7 items-center gap-1.5 rounded-sm bg-accent px-2.5 text-[13px] transition-colors duration-150 hover:bg-input [&_svg]:size-4"
          >
            <TbGitFork />
            Fork
          </Link>
          <IconButton
            sound="copy"
            label={copied ? "Copied" : "Copy component"}
            onClick={() => void loadSource(id).then(copy)}
          >
            <Swap id={copied}>{copied ? <TbCheck className="text-success" /> : <TbCopy />}</Swap>
          </IconButton>
          <IconButton label={`Previous: ${near(-1).name}`} onClick={() => navigate(pathTo(near(-1).id))}>
            <TbArrowLeft />
          </IconButton>
          <IconButton label={`Next: ${near(1).name}`} onClick={() => navigate(pathTo(near(1).id))}>
            <TbArrowRight />
          </IconButton>
          <IconButton label="Code panel" pressed={codeOpen} onClick={() => setCodeOpen(!codeOpen)}>
            <TbTerminal2 />
          </IconButton>
          <SoundMenu />
          <ThemeToggle />
          <IconButton
            label={detailsOpen ? "Close details" : "Open details"}
            className="max-lg:hidden"
            onClick={() => setDetailsOpen(!detailsOpen)}
          >
            {detailsOpen ? <TbLayoutSidebarRightCollapse /> : <TbLayoutSidebarRightExpand />}
          </IconButton>
        </div>
        <div className="relative flex min-h-0 flex-1 flex-col max-lg:flex-none">
          <div
            ref={stage}
            id={`demo-${id}`}
            role="region"
            aria-label={`${entry.name} preview`}
            className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto max-lg:min-h-[26rem] max-lg:flex-none"
          >
            <div
              key={`${id}${run}`}
              data-stage-frame
              className="flex min-h-full items-center justify-center px-4 py-8 max-lg:min-h-[26rem] sm:px-8"
            >
              <Suspense fallback={loading}>
                <div data-stage-frame className="flex w-full max-w-3xl animate-fade justify-center">
                  <DemoView id={id} group={entry.group.id} />
                </div>
              </Suspense>
            </div>
          </div>
          {inspect && <Inspector key={id} stage={stage} onExit={stopInspecting} />}
        </div>
        <CodePanel key={id} entry={entry} open={codeOpen} onOpenChange={setCodeOpen} onReplay={() => setRun(run + 1)} />
      </div>
      <aside
        aria-label="Details"
        inert={!detailsOpen ? true : undefined}
        className={cn(
          "shrink-0 overflow-hidden border-border max-lg:border-t lg:transition-[width] lg:duration-260 lg:ease-glide",
          detailsOpen ? "lg:w-80 lg:border-s" : "max-lg:hidden lg:w-0",
        )}
      >
        <div className="h-full overflow-y-auto [scrollbar-width:thin] lg:w-80">
          <Suspense>
            <DetailsPanel key={id} entry={entry} />
          </Suspense>
        </div>
      </aside>
    </main>
  );
}
