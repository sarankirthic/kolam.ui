import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { useEffect, useRef } from "react";

/* The site's own code colors, so both themes work without a second stylesheet. */
const colors = HighlightStyle.define([
  { tag: [tags.comment], color: "var(--muted-foreground)", fontStyle: "italic" },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], color: "var(--code-string)" },
  { tag: [tags.keyword, tags.bool, tags.null, tags.tagName], color: "var(--code-keyword)" },
  { tag: [tags.number], color: "var(--warning)" },
  { tag: [tags.function(tags.variableName), tags.typeName, tags.className], color: "var(--chart-7)" },
]);
const look = EditorView.theme({
  "&": { height: "100%", fontSize: "13px", backgroundColor: "transparent", color: "var(--foreground)" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-mono, ui-monospace, monospace)", lineHeight: "1.375rem" },
  ".cm-content": { caretColor: "var(--foreground)", paddingBlock: "0.75rem" },
  ".cm-cursor": { borderLeftColor: "var(--foreground)" },
  ".cm-gutters": { backgroundColor: "var(--background)", color: "var(--muted-foreground)", border: "none" },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "color-mix(in srgb, var(--accent) 45%, transparent)" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": {
    backgroundColor: "color-mix(in srgb, var(--code-keyword) 28%, transparent)",
  },
  ".cm-panels, .cm-tooltip": {
    backgroundColor: "var(--popover)",
    color: "var(--popover-foreground)",
    borderColor: "var(--border)",
  },
  ".cm-tooltip-autocomplete > ul > li[aria-selected]": {
    backgroundColor: "var(--accent)",
    color: "var(--accent-foreground)",
  },
  ".cm-textfield, .cm-button": {
    backgroundColor: "var(--field)",
    backgroundImage: "none",
    color: "inherit",
    borderColor: "var(--border)",
  },
});

/** Each file keeps its own undo history while the editor is open. Give it a new `key` to drop them. */
export function Editor({
  path,
  code,
  onChange,
}: {
  path: string;
  code: string;
  onChange: (path: string, code: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const files = useRef(new Map<string, EditorState>());
  const latest = useRef({ code, onChange });
  useEffect(() => {
    latest.current = { code, onChange };
  });

  useEffect(() => {
    const open = files.current;
    const view = new EditorView({
      parent: box.current!,
      state:
        open.get(path) ??
        EditorState.create({
          doc: latest.current.code,
          extensions: [
            basicSetup,
            // Escape, then Tab, still moves focus out of the editor.
            keymap.of([indentWithTab]),
            path.endsWith(".css") ? [] : javascript({ jsx: true, typescript: true }),
            syntaxHighlighting(colors),
            look,
            EditorView.contentAttributes.of({ "aria-label": `Code of ${path}` }),
            EditorView.updateListener.of((update) => {
              if (update.docChanged) latest.current.onChange(path, update.state.doc.toString());
            }),
          ],
        }),
    });
    return () => {
      open.set(path, view.state);
      view.destroy();
    };
  }, [path]);

  return <div ref={box} className="h-full" />;
}
