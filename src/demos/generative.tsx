import { type ReactNode, useEffect, useState } from "react";
import { TbRefresh } from "react-icons/tb";
import { AgentMap } from "@/components/ui/kolam/agent-map";
import { Button } from "@/components/ui/kolam/button";
import { CodeBlock } from "@/components/ui/kolam/code-block";
import { Composer } from "@/components/ui/kolam/composer";
import { Conversion } from "@/components/ui/kolam/conversion";
import { DocumentAgent } from "@/components/ui/kolam/document-agent";
import { ImageGeneration } from "@/components/ui/kolam/image-generation";
import { InlineCitations } from "@/components/ui/kolam/inline-citations";
import { ProductCards } from "@/components/ui/kolam/product-cards";
import { StreamingText } from "@/components/ui/kolam/streaming-text";
import { Weather } from "@/components/ui/kolam/weather";
import { products } from "./products";
import { scenes } from "./scenes";

function ImageDemo() {
  const [n, setN] = useState(0);
  const [p, setP] = useState(0);
  const scene = scenes[n % scenes.length];
  useEffect(() => {
    if (p >= 100) return;
    const t = setTimeout(() => setP(Math.min(100, p + 2.5)), 110);
    return () => clearTimeout(t);
  }, [p]);
  return (
    <ImageGeneration
      {...scene}
      progress={p}
      onRetry={() => {
        setN(n + 1);
        setP(0);
      }}
    />
  );
}

function StreamDemo() {
  const [k, setK] = useState(0);
  return (
    <div className="grid w-full gap-4">
      <p className="min-h-24 max-w-prose text-[15px] leading-7">
        <StreamingText
          key={k}
          text="A kolam starts as a grid of dots. One unbroken line then loops around every dot and returns to where it began. The pattern lasts a day, and a new one is drawn the next morning."
        />
      </p>
      <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setK(k + 1)}>
        <TbRefresh />
        Play again
      </Button>
    </div>
  );
}

const demos: Record<string, ReactNode> = {
  "agent-map": (
    <AgentMap
      title="Morning in Chennai"
      route
      places={[
        { id: "a", name: "Marina Beach", note: "Sunrise at 6:20", lat: 13.05, lng: 80.2824 },
        { id: "b", name: "Kapaleeshwarar Temple", note: "Quiet before 8", lat: 13.0337, lng: 80.2697 },
        { id: "c", name: "Guindy National Park", note: "Opens at 9", lat: 13.0036, lng: 80.2293 },
        { id: "d", name: "Elliot's Beach", note: "Coffee nearby", lat: 12.9988, lng: 80.2718 },
      ]}
    />
  ),

  "product-cards": (
    <div className="grid w-full min-w-0 max-w-2xl gap-4 text-[15px] leading-6">
      <p className="max-w-[85%] justify-self-end rounded-2xl bg-secondary px-4 py-2.5">
        Which headphones are best for long flights?
      </p>
      <p>
        Over-ear pairs block more engine noise. Earbuds are lighter, and easier to sleep in. These four are worth a
        look:
      </p>
      <ProductCards products={products} />
    </div>
  ),

  composer: (
    <Composer
      drafts={[
        {
          label: "Direct",
          draft: {
            to: ["priya@example.com"],
            subject: "Moving Thursday's review",
            body: "Hi Priya,\n\nThe build needs one more day of testing. Can we move the review to Friday at 11?\n\nSaran",
          },
        },
        {
          label: "Warmer",
          draft: {
            to: ["priya@example.com"],
            subject: "Could we move the review?",
            body: "Hi Priya,\n\nThank you for making time on Thursday. Testing turned up something worth fixing first. Would Friday at 11 work for you?\n\nSaran",
          },
        },
      ]}
    />
  ),

  "image-generation": <ImageDemo />,

  weather: (
    <Weather
      forecast={{
        place: "Chennai",
        now: 28,
        feels: 32,
        sky: "cloud",
        summary: "Cloudy, with rain after four",
        hours: [
          { time: "2 pm", temp: 29, sky: "sun" },
          { time: "3 pm", temp: 29, sky: "cloud" },
          { time: "4 pm", temp: 28, sky: "rain", rain: 40 },
          { time: "5 pm", temp: 26, sky: "rain", rain: 70 },
          { time: "6 pm", temp: 26, sky: "storm", rain: 80 },
          { time: "7 pm", temp: 25, sky: "cloud" },
        ],
        days: [
          { day: "Today", low: 23, high: 29, sky: "rain" },
          { day: "Wed", low: 22, high: 28, sky: "storm" },
          { day: "Thu", low: 23, high: 30, sky: "cloud" },
          { day: "Fri", low: 24, high: 31, sky: "sun" },
        ],
      }}
    />
  ),

  conversion: (
    <Conversion
      defaultFrom="km"
      defaultTo="mi"
      defaultValue={42.195}
      units={[
        { id: "m", label: "metres", perBase: 1 },
        { id: "km", label: "kilometres", perBase: 0.001 },
        { id: "mi", label: "miles", perBase: 1 / 1609.344 },
        { id: "ft", label: "feet", perBase: 1 / 0.3048 },
      ]}
    />
  ),

  "document-agent": (
    <DocumentAgent
      title="Leave policy"
      text={
        "Employees may take leave at any time, subject to approval. Requests should be made as soon as possible. The manager will respond in due course.\n\nUnused leave is carried over."
      }
      edits={[
        {
          id: "1",
          find: "as soon as possible",
          replace: "at least 14 days before the first day of leave",
          reason: "Gives a clear deadline",
        },
        {
          id: "2",
          find: "in due course",
          replace: "within three working days",
          reason: "Sets an expectation for managers",
        },
        {
          id: "3",
          find: "is carried over",
          replace: "carries over, up to 10 days",
          reason: "Adds the limit from the contract",
        },
      ]}
    />
  ),

  "streaming-text": <StreamDemo />,

  "inline-citations": (
    <InlineCitations
      text="Kolam patterns are studied as a form of array grammar [1]. Mirror curves give another way to describe the same line [2], and both can produce patterns that no one has drawn before [1,2]."
      sources={[
        {
          title: "Sample paper on array grammars",
          url: "https://example.com/grammars",
          quote: "Sample quote to show the layout.",
        },
        { title: "Sample article on mirror curves", url: "https://example.org/curves" },
      ]}
    />
  ),

  "code-block": (
    <CodeBlock
      title="use-toast.tsx"
      highlight={[5]}
      code={
        'import { toast } from "@/components/ui/kolam/toast";\n\n// Works outside React too\nexport async function save(id: number) {\n  const ok = await fetch(`/api/notes/${id}`, { method: "PUT" });\n  toast(ok ? "Saved" : "Could not save");\n  return ok;\n}'
      }
    />
  ),
};

export default demos;
