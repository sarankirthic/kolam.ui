import { Component, type ComponentType, type ReactNode, StrictMode, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import themeCss from "@/index.css?raw";
import "@/index.css";
import type { FromFrame, ToFrame } from "./messages";
import { run } from "./run";
import { DEMO, sources } from "./sources";

/*
 * Runs whatever code it is sent, so it only works inside a sandboxed frame. There the browser gives it
 * an origin of its own, out of reach of the site's pages and storage. Opened any other way it does nothing.
 */
if (window.origin === "null" && window.parent !== window) start();

class Catch extends Component<{ children: ReactNode; onError: (error: unknown) => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    this.props.onError(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Shown({ onShown }: { onShown: () => void }) {
  useEffect(onShown, [onShown]);
  return null;
}

function start() {
  const send = (message: FromFrame) => window.parent.postMessage(message, "*");
  const textOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

  // Reading localStorage throws in here, so give the components one that forgets.
  const saved = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    value: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => void saved.set(key, String(value)),
      removeItem: (key: string) => void saved.delete(key),
      clear: () => saved.clear(),
    },
  });

  const root = createRoot(document.getElementById("root")!);
  const ownStyles = document.head.appendChild(document.createElement("style"));
  let request = 0;
  let turn = 0;
  let good: { view: ReactNode; css: string } | null = null;

  const show = (view: ReactNode, css: string, onShown: () => void, onError: (error: unknown) => void) => {
    ownStyles.textContent = css;
    root.render(
      <StrictMode key={++turn}>
        <Catch onError={onError}>
          {view}
          <Shown onShown={onShown} />
        </Catch>
      </StrictMode>,
    );
  };

  /* The site's stylesheet holds only the classes the site uses. Once code changes, Tailwind makes the rest. */
  let tailwind: Promise<unknown> | undefined;
  const loadTailwind = () => {
    if (tailwind) return;
    const theme = document.createElement("style");
    theme.setAttribute("type", "text/tailwindcss");
    theme.textContent = themeCss.replace(/@font-face\s*{[^}]*}/g, "").replace(/@source[^;]*;/g, "");
    document.head.insertBefore(theme, ownStyles);
    tailwind = import("@tailwindcss/browser");
  };

  const runCode = async ({ id, demo, edits, dark, sound }: Extract<ToFrame, { type: "run" }>) => {
    request = id;
    document.documentElement.classList.toggle("dark", dark);
    saved.set("sound-pack", JSON.stringify(sound));
    const fail = (error: unknown) => {
      if (id === request) send({ type: "error", id, message: textOf(error) });
    };
    try {
      if (Object.keys(edits).length) loadTailwind();
      const { modules, css } = await run(
        [DEMO, "src/layout/theme.tsx", "src/layout/sound-setting.tsx", "src/components/ui/kolam/toast.tsx"],
        { ...sources, [DEMO]: demo, ...edits },
      );
      if (id !== request) return;
      type Parts = Record<string, ComponentType<{ children?: ReactNode }>>;
      const [{ default: Demo }, { ThemeProvider }, { SoundProvider }, { Toaster }] = modules as Parts[];
      if (!Demo) throw new Error(`${DEMO} needs a default export: the component to show.`);
      const view = (
        <ThemeProvider>
          <SoundProvider>
            <div className="flex min-h-dvh items-center justify-center px-4 py-8 sm:px-8">
              <div className="flex w-full max-w-3xl justify-center">
                <Suspense>
                  <Demo />
                </Suspense>
              </div>
            </div>
            <Toaster />
          </SoundProvider>
        </ThemeProvider>
      );
      const last = good;
      show(
        view,
        css,
        () => {
          good = { view, css };
          if (id === request) send({ type: "ok", id });
        },
        (error) => {
          fail(error);
          // Put the last working version back.
          good = last;
          if (last) show(last.view, last.css, () => {}, () => (good = null));
        },
      );
    } catch (error) {
      fail(error);
    }
  };

  window.addEventListener("message", (e: MessageEvent<ToFrame>) => {
    if (e.source !== window.parent) return;
    if (e.data.type === "run") void runCode(e.data);
    if (e.data.type === "theme") {
      document.documentElement.classList.toggle("dark", e.data.dark);
      // The theme is read once, at the start, so start again.
      if (good) show(good.view, good.css, () => {}, () => {});
    }
  });
  // Demo links point at pages of this site, which would replace the preview.
  document.addEventListener("click", (e) => {
    const link = (e.target as Element).closest?.("a");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    if (!link.getAttribute("href")?.startsWith("#")) e.preventDefault();
  });
  // Errors in event handlers and timers do not reach React.
  window.addEventListener("error", (e) => send({ type: "error", id: request, message: e.message }));
  window.addEventListener("unhandledrejection", (e) =>
    send({ type: "error", id: request, message: textOf(e.reason) }),
  );
  send({ type: "ready" });
}
