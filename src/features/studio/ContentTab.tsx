import { Switch } from "@/components/ui/switch";
import { SOCIAL_LABELS } from "@/lib/signature/compile";
import { SOCIAL_IDS } from "@/lib/signature/schema";
import { mailtoHref, safeUrl, whatsappHref } from "@/lib/signature/url";
import { useStudio } from "@/state/store";
import { Group, TextField } from "./fields";
import { ImageField } from "./ImageField";

const badLink = (v: string) => (v.trim() && !safeUrl(v) ? "This link cannot be used." : undefined);

export function ContentTab() {
  const s = useStudio((st) => st.signature);
  const patch = useStudio((st) => st.patch);
  const setDisclaimer = useStudio((st) => st.setDisclaimer);
  const { person, contact, company, social, cta } = s;
  const emailBad = contact.email.trim() !== "" && !mailtoHref(contact.email);

  return (
    <div className="flex flex-col gap-8">
      <Group title="Person">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Full name"
            value={person.name}
            onChange={(name) => patch("person", { name })}
            autoComplete="name"
          />
          <TextField
            label="Job title"
            value={person.title}
            onChange={(title) => patch("person", { title })}
          />
          <TextField
            label="Department"
            value={person.department}
            onChange={(department) => patch("person", { department })}
          />
          <TextField
            label="Pronouns"
            value={person.pronouns}
            placeholder="she/her"
            onChange={(pronouns) => patch("person", { pronouns })}
          />
        </div>
        <ImageField
          label="Photo"
          value={person.avatarUrl}
          onChange={(avatarUrl) => patch("person", { avatarUrl })}
          shownWidth={s.style.avatarSize}
          shownHeight={s.style.avatarSize}
          round={s.style.avatarShape === "circle"}
        />
      </Group>

      <Group title="Contact">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Phone"
            type="tel"
            value={contact.phone}
            onChange={(phone) => patch("contact", { phone })}
          />
          <TextField
            label="Mobile"
            type="tel"
            value={contact.mobile}
            onChange={(mobile) => patch("contact", { mobile })}
          />
          <TextField
            label="E-mail"
            type="email"
            value={contact.email}
            onChange={(email) => patch("contact", { email })}
            invalid={emailBad}
            hint={emailBad ? "This does not look like an e-mail address." : undefined}
          />
          <TextField
            label="Website"
            type="url"
            value={contact.website}
            onChange={(website) => patch("contact", { website })}
            invalid={!!badLink(contact.website)}
            hint={badLink(contact.website)}
          />
        </div>
        <TextField
          label="Address"
          value={contact.address}
          onChange={(address) => patch("contact", { address })}
        />
      </Group>

      <Group title="Company">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Company name"
            value={company.name}
            onChange={(name) => patch("company", { name })}
          />
          <TextField
            label="Company numbers"
            value={company.legal}
            placeholder="NIP · KRS · VAT"
            onChange={(legal) => patch("company", { legal })}
          />
        </div>
        <ImageField
          label="Logo"
          value={company.logoUrl}
          onChange={(logoUrl) => patch("company", { logoUrl })}
          shownWidth={company.logoWidth}
          shownHeight={company.logoHeight}
        />
      </Group>

      <Group title="Social profiles">
        <div className="grid gap-3 sm:grid-cols-2">
          {SOCIAL_IDS.map((id) => {
            const value = social[id];
            const bad =
              value.trim() !== "" && !(id === "whatsapp" ? whatsappHref(value) : safeUrl(value));
            return (
              <TextField
                key={id}
                label={SOCIAL_LABELS[id]}
                value={value}
                placeholder={id === "whatsapp" ? "+48 600 000 000" : "https://"}
                onChange={(v) => patch("social", { [id]: v })}
                invalid={bad}
                hint={bad ? "This link cannot be used." : undefined}
              />
            );
          })}
        </div>
      </Group>

      <Group
        title="Call-to-action button"
        action={
          <Switch
            aria-label="Show the button"
            checked={cta.enabled}
            onCheckedChange={(enabled) => patch("cta", { enabled })}
          />
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Button text"
            value={cta.text}
            onChange={(text) => patch("cta", { text })}
          />
          <TextField
            label="Button link"
            type="url"
            value={cta.url}
            placeholder="https://calendly.com/…"
            onChange={(url) => patch("cta", { url })}
            invalid={!!badLink(cta.url)}
            hint={badLink(cta.url)}
          />
        </div>
      </Group>

      <Group title="Small print">
        <TextField
          label="Disclaimer or privacy note"
          multiline
          value={s.disclaimer}
          onChange={setDisclaimer}
        />
      </Group>
    </div>
  );
}
