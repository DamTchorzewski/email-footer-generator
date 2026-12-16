import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTeam } from "@/state/team";
import { Loading } from "./Loading";
import { SECTIONS } from "./sections";

const sectionLabel = (id: string, label: string, people?: number) =>
  id === "team" && people ? `${label} (${people})` : label;

/** The studio: its sections as tabs on every screen (no inner scroll; the tab row wraps). */
export function StudioTabs() {
  const people = useTeam((s) => s.csv?.rows.length);
  return (
    <section aria-labelledby="studio-title" className="@container flex min-w-0 flex-col gap-4">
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
