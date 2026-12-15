import { LayoutTemplate, Link2, Palette, PenLine, Users } from "lucide-react";
import { lazy, type ComponentType } from "react";
import { TemplatesTab } from "./TemplatesTab";

// the first section is in the entry chunk; the others load on demand
const ContentTab = lazy(() => import("./ContentTab").then((m) => ({ default: m.ContentTab })));
const StyleTab = lazy(() => import("./StyleTab").then((m) => ({ default: m.StyleTab })));
const TeamTab = lazy(() => import("../team/TeamTab").then((m) => ({ default: m.TeamTab })));
const UtmTab = lazy(() => import("./UtmTab").then((m) => ({ default: m.UtmTab })));

export interface StudioSection {
  id: "templates" | "content" | "style" | "team" | "utm";
  label: string;
  hint: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  Body: ComponentType;
}

export const SECTIONS: StudioSection[] = [
  {
    id: "templates",
    label: "Templates",
    hint: "Six layouts",
    icon: LayoutTemplate,
    Body: TemplatesTab,
  },
  {
    id: "content",
    label: "Content",
    hint: "You, contact, company",
    icon: PenLine,
    Body: ContentTab,
  },
  { id: "style", label: "Styling", hint: "Palette, fonts, sizes", icon: Palette, Body: StyleTab },
  { id: "team", label: "Team CSV", hint: "Everyone at once", icon: Users, Body: TeamTab },
  { id: "utm", label: "UTM", hint: "Track link clicks", icon: Link2, Body: UtmTab },
];
