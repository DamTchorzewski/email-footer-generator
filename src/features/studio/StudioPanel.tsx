import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useTeam } from "@/state/team";
import { Loading } from "./Loading";
import { SECTIONS } from "./sections";

const sectionLabel = (id: string, label: string, people?: number) =>
  id === "team" && people ? `${label} (${people})` : label;

/** Narrow screens: the sections as tabs (no inner scroll; the tab row wraps). */
export function StudioTabs() {
  const people = useTeam((s) => s.csv?.rows.length);
  return (
    <section aria-labelledby="studio-title" className="flex min-w-0 flex-col gap-4">
      <h2 id="studio-title" className="text-lg font-semibold tracking-tight">
        Design your signature
      </h2>
      <Tabs defaultValue="templates" className="flex flex-col gap-5">
        <TabsList aria-label="Studio sections">
          {SECTIONS.map((s) => (
            <TabsTrigger key={s.id} value={s.id}>
              {sectionLabel(s.id, s.label, people)}
            </TabsTrigger>
          ))}
        </TabsList>
        {SECTIONS.map(({ id, Body }) => (
          <TabsContent key={id} value={id}>
            <Loading>
              <Body />
            </Loading>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Wide screens: a pinned list of sections that follows the page scroll and jumps to a section. */
export function StudioNav() {
  const people = useTeam((s) => s.csv?.rows.length);
  const [active, setActive] = useState<string>("templates");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        const first = visible.sort(
          (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
        )[0];
        if (first) setActive(first.target.id.replace("section-", ""));
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    for (const s of SECTIONS) {
      const el = document.getElementById(`section-${s.id}`);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Studio sections" className="sticky top-[88px] flex flex-col gap-1">
      {SECTIONS.map(({ id, label, hint, icon: Icon }) => {
        const current = id === active;
        return (
          <a
            key={id}
            href={`#section-${id}`}
            aria-current={current ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault();
              const target = document.getElementById(`section-${id}`);
              target?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
              target?.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
              setActive(id);
            }}
            className={cn(
              "group flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 transition-colors",
              current
                ? "border-teal bg-raised text-fg"
                : "border-transparent text-dim hover:bg-raised/60 hover:text-fg",
            )}
          >
            <Icon aria-hidden className={cn("size-4 shrink-0", current && "text-teal")} />
            <span className="flex flex-col">
              <span className="text-sm font-medium">{sectionLabel(id, label, people)}</span>
              <span className="text-xs text-faint">{hint}</span>
            </span>
          </a>
        );
      })}
    </nav>
  );
}

/** Wide screens: every section one under another, in the page's own scroll. */
export function StudioSections() {
  return (
    <section aria-labelledby="studio-title" className="flex min-w-0 flex-col gap-4">
      <h2 id="studio-title" className="text-lg font-semibold tracking-tight">
        Design your signature
      </h2>
      {SECTIONS.map(({ id, label, Body }, i) => (
        <section
          key={id}
          id={`section-${id}`}
          aria-labelledby={`section-${id}-title`}
          className={cn(
            "flex scroll-mt-[88px] flex-col gap-4",
            i > 0 && "border-t border-line pt-8",
          )}
        >
          <h3
            id={`section-${id}-title`}
            tabIndex={-1}
            className="text-xs font-semibold tracking-[0.12em] text-teal uppercase focus:outline-none"
          >
            {label}
          </h3>
          <Loading>
            <Body />
          </Loading>
          <div className="pb-6" />
        </section>
      ))}
    </section>
  );
}
