import { type ReactNode, use } from "react";
import { TbCheck, TbCopy } from "react-icons/tb";
import { IconButton } from "@/components/icon-button";
import { type Entry, loadDetails } from "@/demos/catalog";
import { Swap } from "@/lib/kolam/motion";
import { useCopy } from "@/lib/kolam/utils";
import { REGISTRY_OWNER_REPO } from "@/registryConfig";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="grid grid-cols-[minmax(0,1fr)] gap-3">
    <h3 className="text-[13px] font-medium text-muted-foreground">{title}</h3>
    {children}
  </section>
);

function CopyBox({ text }: { text: string }) {
  const [copied, copy] = useCopy();
  return (
    <div className="flex min-h-9.5 items-center gap-1 rounded-md border border-border ps-3 pe-1">
      <code className="min-w-0 flex-1 py-2 font-mono text-xs leading-4.5">{text}</code>
      <IconButton sound="copy" label={copied ? "Copied" : "Copy command"} onClick={() => void copy(text)}>
        <Swap id={copied}>{copied ? <TbCheck className="text-success" /> : <TbCopy />}</Swap>
      </IconButton>
    </div>
  );
}

export function DetailsPanel({ entry }: { entry: Entry }) {
  const details = use(loadDetails(entry.id));
  const others = details.files.filter((f) => f.startsWith("src/components")).length - 1;
  const native = [...new Set(details.parts.flatMap((p) => p.native ?? []))];
  const notes = [
    details.doc,
    details.packages.includes("@floating-ui/react") && "Uses Floating UI for positioning, focus and keyboard control.",
    native.length > 0 && `Also takes the usual ${native.map((n) => `<${n}>`).join(" and ")} attributes.`,
    others > 0
      ? `Uses ${others} other ${others === 1 ? "file" : "files"} from this library, listed above.`
      : "Stands alone, with no other components needed.",
    details.packages.includes("three")
      ? "Draws with three.js, so it is heavier than the rest. Turns motion off when the system asks for less."
      : "Needs no animation library, and turns motion off when the system asks for less.",
  ].filter(Boolean) as string[];
  return (
    <div className="grid animate-fade grid-cols-[minmax(0,1fr)] content-start gap-9 p-6">
      <header>
        <h2 className="text-lg leading-6 font-semibold tracking-tight">{entry.name}</h2>
        <p className="mt-1.5 text-sm leading-5 text-muted-foreground">{entry.note}</p>
      </header>
      <Section title="Install">
        <CopyBox text={`npx shadcn@latest add ${REGISTRY_OWNER_REPO}/${entry.id}`} />
        <details className="text-[13px] text-muted-foreground">
          <summary className="cursor-pointer select-none">Or copy the files by hand</summary>
          <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)] gap-2.5">
            {details.packages.length ? (
              <CopyBox text={`npm install ${details.packages.join(" ")}`} />
            ) : (
              <p>No packages needed.</p>
            )}
            <p>Then copy {details.files.length === 1 ? "this file" : "these files"}, keeping the paths:</p>
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5 font-mono text-xs">
              {details.files.map((f) => (
                <li key={f} className="leading-4.5 wrap-anywhere">
                  <span className="text-muted-foreground">{f.slice(0, f.lastIndexOf("/") + 1)}</span>
                  {f.slice(f.lastIndexOf("/") + 1)}
                </li>
              ))}
            </ul>
          </div>
        </details>
      </Section>
      {details.parts
        .filter((p) => p.props.length)
        .map((part, _, all) => (
          <Section key={part.name} title={all.length > 1 ? `${part.name} props` : "Props"}>
            <div className="overflow-x-auto [scrollbar-width:thin]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    {["Prop", "Type", "Default"].map((h) => (
                      <th key={h} scope="col" className="py-2 pe-3 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {part.props.map((p) => (
                    <tr key={p.name} className="border-b border-border align-top last:border-0">
                      <td className="py-2.5 pe-3">{p.name}</td>
                      <td className="py-2.5 pe-3 leading-5 break-words text-muted-foreground">{p.type}</td>
                      <td className="py-2.5 leading-5 break-words text-muted-foreground">
                        {p.required ? <span className="font-sans text-foreground">Required</span> : (p.default ?? "")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        ))}
      <Section title="Good to know">
        <ul className="grid gap-2.5 text-[13px] leading-5">
          {notes.map((n) => (
            <li key={n} className="flex gap-2.5">
              <TbCheck aria-hidden className="mt-0.5 size-3.5 shrink-0 text-success" />
              {n}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
