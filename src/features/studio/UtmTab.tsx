import { Copy } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { safeUrl, withUtm } from "@/lib/signature/url";
import { useStudio } from "@/state/store";
import { copyText } from "../export/files";
import { toast } from "../export/toast-store";
import { Group, SwitchField, TextField } from "./fields";

const PRESETS = [
  { label: "E-mail signature", source: "email-signature", medium: "email" },
  { label: "Newsletter", source: "newsletter", medium: "email" },
  { label: "Sales outreach", source: "sales", medium: "email" },
];

/** The UTM builder: tags the signature's links so a web analytics tool can count visits from e-mail. */
export function UtmTab() {
  const utm = useStudio((s) => s.signature.utm);
  const website = useStudio((s) => s.signature.contact.website);
  const ctaUrl = useStudio((s) => s.signature.cta.url);
  const patch = useStudio((s) => s.patch);
  const base = safeUrl(website) || safeUrl(ctaUrl) || "https://example.com/";
  const example = useMemo(() => withUtm(base, utm), [base, utm]);
  const slug = (v: string) => v.replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-8">
      <Group title="Track clicks from your signature">
        <p className="text-sm text-dim">
          Adds labels to your links (UTM tags) so Google Analytics, Plausible or Matomo can show how
          many visits came from e-mail. Nothing is tracked by this app.
        </p>
        <SwitchField
          label="Add tracking labels to links"
          checked={utm.enabled}
          onChange={(enabled) => patch("utm", { enabled })}
        />
      </Group>

      <Group title="Labels" className={utm.enabled ? "" : "opacity-60"}>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.label}
              size="sm"
              variant="ghost"
              onClick={() => patch("utm", { source: p.source, medium: p.medium, enabled: true })}
            >
              {p.label}
            </Button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Source (utm_source)"
            value={utm.source}
            placeholder="email-signature"
            onChange={(source) => patch("utm", { source: slug(source) })}
          />
          <TextField
            label="Medium (utm_medium)"
            value={utm.medium}
            placeholder="email"
            onChange={(medium) => patch("utm", { medium: slug(medium) })}
          />
          <TextField
            label="Campaign (utm_campaign)"
            value={utm.campaign}
            placeholder="team-2026"
            onChange={(campaign) => patch("utm", { campaign: slug(campaign) })}
          />
          <TextField
            label="Content (utm_content)"
            value={utm.content}
            placeholder="signature-link"
            onChange={(content) => patch("utm", { content: slug(content) })}
          />
        </div>
      </Group>

      <Group title="Which links" className={utm.enabled ? "" : "opacity-60"}>
        <SwitchField
          label="Website"
          checked={utm.website}
          onChange={(v) => patch("utm", { website: v })}
        />
        <SwitchField label="Button" checked={utm.cta} onChange={(v) => patch("utm", { cta: v })} />
        <SwitchField
          label="Social profiles"
          hint="Most social sites ignore the labels; off by default."
          checked={utm.social}
          onChange={(v) => patch("utm", { social: v })}
        />
      </Group>

      <Group title="Example link">
        <p
          className="rounded-lg border border-line bg-bg/70 p-3 font-mono text-xs break-all text-dim"
          data-testid="utm-example"
        >
          {utm.enabled ? example : base}
        </p>
        <Button
          size="sm"
          className="self-start"
          onClick={() =>
            void copyText(utm.enabled ? example : base).then(
              () => toast("Link copied"),
              () => toast("Copying is blocked in this browser", "bad"),
            )
          }
        >
          <Copy aria-hidden /> Copy link
        </Button>
      </Group>
    </div>
  );
}
