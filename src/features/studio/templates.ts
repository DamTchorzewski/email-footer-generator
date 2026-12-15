import type { TemplateId } from "@/lib/signature/schema";

export const TEMPLATES: { id: TemplateId; label: string; detail: string }[] = [
  { id: "classic", label: "Classic", detail: "Photo beside the details" },
  { id: "vertical", label: "Vertical", detail: "Stacked, with a divider" },
  { id: "compact", label: "Compact", detail: "Short and minimal" },
  { id: "corporate", label: "Corporate", detail: "Logo banner on top" },
  { id: "big-logo", label: "Big logo", detail: "Logo first, then you" },
  { id: "modern", label: "Modern", detail: "Accent bar on the side" },
];
