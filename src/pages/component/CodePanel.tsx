import { type CSSProperties, Suspense, use, useState } from "react";
import {
  TbBrandCss3,
  TbBrandReact,
  TbCheck,
  TbChevronDown,
  TbChevronUp,
  TbCopy,
  TbDownload,
  TbMarkdown,
  TbRefresh,
} from "react-icons/tb";
import { IconButton } from "@/components/icon-button";
import { CodeLines } from "@/components/ui/kolam/code-block";
import { type Details, type Entry, fileName, loadDetails, loadSource, loadStyles } from "@/demos/catalog";
import { useSaved } from "@/layout/sidebar";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp, useCopy } from "@/lib/kolam/utils";
import { REGISTRY_OWNER_REPO } from "@/registryConfig";

/** Instructions to paste into a coding assistant. */
function promptFor(entry: Entry, details: Details) {
  const list = details.files.map((f) => `- \`${f}\``).join("\n");
  const props = details.parts
    .flatMap((part) =>
      part.props.filter((p) => p.required).map((p) => `- \`${part.name}\` needs \`${p.name}\`: \`${p.type}\``),
    )
    .join("\n");
  return `# Add the ${entry.name} component

${details.doc ?? entry.note}

## Install

\`\`\`sh
npx shadcn@latest add ${REGISTRY_OWNER_REPO}/${entry.id}
\`\`\`

Or by hand: copy these files from Kolam UI, keeping the same paths, then

${list}

${details.packages.length ? `\`\`\`sh\nnpm install ${details.packages.join(" ")}\n\`\`\`` : "No packages are needed."}

## Set up

- The project uses React 19, TypeScript and Tailwind CSS 4.
- \`@/\` points at \`src/\`.
- Colors, easing and keyframes come from \`src/index.css\`. Add any that are missing.
${props ? `\n## Required props\n\n${props}\n` : ""}
## Check

- It works with the keyboard alone and shows a visible focus ring.
- It looks right in the light and dark themes.
- Motion turns off when the system asks for reduced motion.
`;
}
const loadPrompt = new Map<string, Promise<string>>();
const promptOf = (entry: Entry) => {
  if (!loadPrompt.has(entry.id))
    loadPrompt.set(
      entry.id,
      loadDetails(entry.id).then((d) => promptFor(entry, d)),
    );
  return loadPrompt.get(entry.id)!;
};

function Code({ file, label }: { file: Promise<string>; label: string }) {
  return <CodeLines code={use(file).trim()} label={label} className="h-full animate-fade [contain:strict]" />;
}

export function CodePanel({
  entry,
  open,
  onOpenChange,
  onReplay,
}: {
  entry: Entry;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReplay: () => void;
}) {
  const [tab, setTab] = useState(0);
  const [height, setHeight] = useSaved<number>("code-height", 40);
  const [held, setHeld] = useState(false);
  const [copied, copy] = useCopy();
  const tabs = [
    { name: fileName(entry.id), icon: <TbBrandReact />, load: () => loadSource(entry.id) },
    { name: "styles.css", icon: <TbBrandCss3 />, load: () => loadStyles(entry.id) },
    { name: "prompt.md", icon: <TbMarkdown />, load: () => promptOf(entry) },
  ];
  const current = tabs[tab];
  const download = async () => {
    const url = URL.createObjectURL(new Blob([await current.load()], { type: "text/plain" }));
    Object.assign(document.createElement("a"), { href: url, download: current.name }).click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const resize = (next: number) => setHeight(clamp(Math.round(next * 10) / 10, 20, 75));
  return (
    <section
      aria-label="Code"
      className={cn(
        "relative flex shrink-0 flex-col overflow-hidden border-t border-border bg-card/40 max-lg:h-96",
        !held && "transition-[height] duration-260 ease-glide",
        open ? "lg:h-(--code)" : "h-10! ",
      )}
      style={{ "--code": `${height}dvh` } as CSSProperties}
    >
      {open && (
        <div
          role="separator"
          tabIndex={0}
          aria-label="Resize code panel"
          aria-orientation="horizontal"
          aria-valuenow={Math.round(height)}
          aria-valuemin={20}
          aria-valuemax={75}
          className="absolute inset-x-0 -top-px z-10 hidden h-1.5 cursor-row-resize touch-none transition-colors duration-150 hover:bg-input lg:block"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            setHeld(true);
          }}
          onPointerMove={(e) => {
            if (held) resize((1 - e.clientY / window.innerHeight) * 100);
          }}
          onPointerUp={() => setHeld(false)}
          onPointerCancel={() => setHeld(false)}
          onKeyDown={(e) => {
            const d = { ArrowUp: 4, ArrowDown: -4 }[e.key];
            if (d) {
              e.preventDefault();
              resize(height + d);
            }
          }}
        />
      )}
      <div className="flex h-10 shrink-0 items-center gap-0.5 border-b border-border px-1.5">
        <div
          role="tablist"
          aria-label="Files"
          className="me-auto flex min-w-0 gap-0.5 overflow-x-auto [scrollbar-width:none]"
        >
          {tabs.map((t, i) => (
            <button
              key={t.name}
              type="button"
              role="tab"
              aria-selected={i === tab}
              onClick={() => {
                setTab(i);
                onOpenChange(true);
              }}
              className={cn(
                "flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-[13px] whitespace-nowrap transition-colors duration-150 [&_svg]:size-3.5",
                i === tab ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.icon}
              {t.name}
            </button>
          ))}
        </div>
        <IconButton label="Replay animation" onClick={onReplay}>
          <TbRefresh />
        </IconButton>
        <IconButton
          sound="copy"
          label={copied ? "Copied" : "Copy this file"}
          onClick={() => void current.load().then(copy)}
        >
          <Swap id={copied}>{copied ? <TbCheck className="text-success" /> : <TbCopy />}</Swap>
        </IconButton>
        <IconButton label="Download this file" onClick={() => void download()}>
          <TbDownload />
        </IconButton>
        <IconButton label={open ? "Hide code" : "Show code"} onClick={() => onOpenChange(!open)}>
          {open ? <TbChevronDown /> : <TbChevronUp />}
        </IconButton>
      </div>
      <div className="min-h-0 flex-1" inert={!open}>
        <Suspense>
          <Code key={current.name} file={current.load()} label={current.name} />
        </Suspense>
      </div>
    </section>
  );
}
