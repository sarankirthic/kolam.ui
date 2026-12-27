import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { KolamBoard } from "@/components/kolam";
import { PreviewCard } from "@/components/preview-card";
import { Button } from "@/components/ui/kolam/button";
import { KolamPattern } from "@/components/ui/kolam/kolam-pattern";
import { entries, groups, pathTo } from "@/demos/catalog";
import { cn } from "@/lib/utils";
import { SearchMenu } from "@/layout/SearchMenu";

/** Set once the hero kolam has been shown, so it draws once per page load and not on every return to this page. */
let kolamShown = false;

export function HomePage() {
  const navigate = useNavigate();
  const [shown] = useState(kolamShown);
  useEffect(() => {
    kolamShown = true;
  }, []);
  return (
    <main className="mx-auto max-w-[70rem] px-4 pb-20 sm:px-8">
      <section className="grid justify-items-center pt-14 pb-20 text-center sm:pt-24 sm:pb-28">
        <KolamPattern
          fit
          seed={1}
          size={28}
          duration={5}
          repeat={false}
          paused={shown}
          className="mb-9 h-22 w-72 bg-transparent text-primary sm:w-96 dark:bg-transparent dark:text-primary"
        />
        <h1 className="max-w-3xl text-4xl leading-[1.060] font-semibold tracking-[-.025em] text-balance sm:text-6xl">
          {entries.length} animated React components you own
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-7 text-balance text-muted-foreground">
          One file each. Copy what you need into your project, then change anything.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={() => navigate(pathTo(entries[0].id))}>
            Browse components
          </Button>
          <SearchMenu variant="hero" />
        </div>
        <a
          href="https://raw.githubusercontent.com/sarankirthic/kolam.ui/master/kolam-ui.skill"
          download
          className="mt-4 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Download the Claude Skill
        </a>
      </section>

      <div className="grid gap-16">
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={`group-${group.id}`}>
            <h2
              id={`group-${group.id}`}
              className="mb-4 px-1 text-xl font-semibold tracking-tight flex items-center gap-2.5"
            >
              <group.icon aria-hidden className={cn("size-5", group.color)} />
              {group.name}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {group.entries.map((entry) => (
                <PreviewCard key={entry.id} id={entry.id} name={entry.name} note={entry.note} group={group.id} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-20 grid items-center gap-10 overflow-hidden rounded-2xl bg-card px-6 py-12 shadow-raised sm:px-12 lg:grid-cols-[1fr_23rem]">
        <div>
          <h2 className="max-w-sm text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
            Draw your own kolam
          </h2>
          <p className="mt-4 max-w-sm text-lg leading-7 text-muted-foreground">
            A kolam is one line looped around a grid of dots, drawn on doorsteps across Tamil Nadu. It gave this library
            its name.
          </p>
        </div>
        <KolamBoard className="mx-auto w-full max-w-sm" />
      </section>
    </main>
  );
}
