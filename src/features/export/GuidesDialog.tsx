import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GUIDES } from "./guides";

export function GuidesDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Add the signature to your e-mail" description="Pick your e-mail app.">
        <Tabs defaultValue="gmail">
          <TabsList aria-label="E-mail app">
            {GUIDES.map((g) => (
              <TabsTrigger key={g.id} value={g.id}>
                {g.label.replace(" and Outlook.com", "").replace(" (Windows)", "")}
              </TabsTrigger>
            ))}
          </TabsList>
          {GUIDES.map((g) => (
            <TabsContent key={g.id} value={g.id} className="pt-4">
              <h3 className="mb-3 font-semibold">{g.label}</h3>
              <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
                {g.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              {g.note && <p className="mt-4 text-xs text-dim">{g.note}</p>}
            </TabsContent>
          ))}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
