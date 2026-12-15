import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTeam } from "@/state/team";
import { TeamTab } from "../team/TeamTab";
import { ContentTab } from "./ContentTab";
import { StyleTab } from "./StyleTab";
import { TemplatesTab } from "./TemplatesTab";
import { UtmTab } from "./UtmTab";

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
          <ContentTab />
        </TabsContent>
        <TabsContent value="style">
          <StyleTab />
        </TabsContent>
        <TabsContent value="team">
          <TeamTab />
        </TabsContent>
        <TabsContent value="utm">
          <UtmTab />
        </TabsContent>
      </Tabs>
    </section>
  );
}
