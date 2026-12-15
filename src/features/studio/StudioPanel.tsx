import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTeam } from "@/state/team";
import { lazy, Suspense, type ReactNode } from "react";
import { TemplatesTab } from "./TemplatesTab";

// the first tab is in the entry chunk; the others load when opened (Radix mounts only the active tab)
const ContentTab = lazy(() => import("./ContentTab").then((m) => ({ default: m.ContentTab })));
const StyleTab = lazy(() => import("./StyleTab").then((m) => ({ default: m.StyleTab })));
const TeamTab = lazy(() => import("../team/TeamTab").then((m) => ({ default: m.TeamTab })));
const UtmTab = lazy(() => import("./UtmTab").then((m) => ({ default: m.UtmTab })));

const Loading = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<p className="text-sm text-dim">Loading…</p>}>{children}</Suspense>
);

/** The studio: every control of the design, in five tabs. */
export function StudioPanel() {
  const people = useTeam((s) => s.csv?.rows.length);
  return (
    <section aria-labelledby="studio-title" className="flex min-w-0 flex-col gap-4">
      <h2 id="studio-title" className="text-lg font-semibold tracking-tight">
        Design your signature
      </h2>
      <Tabs defaultValue="templates" className="flex flex-col gap-5">
        <TabsList aria-label="Studio sections">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="style">Styling</TabsTrigger>
          <TabsTrigger value="team">Team CSV{people ? ` (${people})` : ""}</TabsTrigger>
          <TabsTrigger value="utm">UTM</TabsTrigger>
        </TabsList>
        <TabsContent value="templates">
          <TemplatesTab />
        </TabsContent>
        <TabsContent value="content">
          <Loading>
            <ContentTab />
          </Loading>
        </TabsContent>
        <TabsContent value="style">
          <Loading>
            <StyleTab />
          </Loading>
        </TabsContent>
        <TabsContent value="team">
          <Loading>
            <TeamTab />
          </Loading>
        </TabsContent>
        <TabsContent value="utm">
          <Loading>
            <UtmTab />
          </Loading>
        </TabsContent>
      </Tabs>
    </section>
  );
}
