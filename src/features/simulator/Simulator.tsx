import { Contrast, Monitor, Moon, Smartphone, Sun } from "lucide-react";
import { useMemo } from "react";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleItem } from "@/components/ui/toggle-group";
import { PRODUCT_NAME } from "@/config/product";
import { cn } from "@/lib/utils";
import { useStudio } from "@/state/store";
import { useView, type ClientId, type Device } from "@/state/view";
import { useCompiled } from "../useCompiled";
import { CLIENTS, clientProfile, renderForClient } from "./clients";
import { DarkCompare } from "./DarkCompare";
import { messageDocument, SAMPLE_MESSAGE } from "./message";
import { SignatureFrame } from "./SignatureFrame";

/** The live client simulator: the signature under an invented e-mail, as each client would show it. */
export function Simulator() {
  const { client, device, dark, compareDark, setClient, setDevice, setDark, setCompareDark } =
    useView();
  const { preview } = useCompiled();
  const sender = useStudio((s) => s.signature.person);
  const email = useStudio((s) => s.signature.contact.email);
  const profile = clientProfile(client);
  const doc = useMemo(
    () => messageDocument(renderForClient(preview, client, dark), profile, dark),
    [preview, client, dark, profile],
  );

  return (
    <section aria-labelledby="simulator-title" className="flex min-w-0 flex-col gap-3">
      <h2 id="simulator-title" className="sr-only">
        Live preview in e-mail apps
      </h2>
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          value={client}
          onValueChange={(v) => v && setClient(v as ClientId)}
          aria-label="E-mail client"
        >
          {CLIENTS.map((c) => (
            <ToggleItem key={c.id} value={c.id}>
              {c.label}
            </ToggleItem>
          ))}
        </ToggleGroup>
        <ToggleGroup
          type="single"
          value={device}
          onValueChange={(v) => v && setDevice(v as Device)}
          aria-label="Screen"
        >
          <ToggleItem value="desktop" title="Desktop">
            <Monitor aria-hidden />
            <span className="sr-only 2xl:not-sr-only">Desktop</span>
          </ToggleItem>
          <ToggleItem value="mobile" title="Mobile">
            <Smartphone aria-hidden />
            <span className="sr-only 2xl:not-sr-only">Mobile</span>
          </ToggleItem>
        </ToggleGroup>
        <ToggleGroup
          type="single"
          value={dark ? "dark" : "light"}
          onValueChange={(v) => v && setDark(v === "dark")}
          aria-label="Colour scheme"
        >
          <ToggleItem value="light" title="Light">
            <Sun aria-hidden />
            <span className="sr-only 2xl:not-sr-only">Light</span>
          </ToggleItem>
          <ToggleItem value="dark" title="Dark">
            <Moon aria-hidden />
            <span className="sr-only 2xl:not-sr-only">Dark</span>
          </ToggleItem>
        </ToggleGroup>
      </div>
      <p className="text-xs text-dim" data-testid="client-note">
        {profile.note}
      </p>

      <div
        className={cn(
          "mx-auto w-full overflow-hidden rounded-2xl border border-line-strong shadow-2xl shadow-black/40 transition-[max-width]",
          device === "mobile" ? "max-w-[390px]" : "max-w-none",
          dark ? "bg-[#1f1f1f]" : "bg-white",
        )}
        data-testid="mail-window"
      >
        <div
          className={cn(
            "flex items-center gap-2 border-b px-4 py-1.5",
            dark ? "border-white/10 bg-[#2a2a2a]" : "border-black/10 bg-[#f3f4f6]",
          )}
        >
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
          <span
            className={cn("ml-2 text-xs font-medium", dark ? "text-white/60" : "text-black/60")}
          >
            {profile.label}
          </span>
          <label
            className={cn(
              "ml-auto inline-flex items-center gap-2 text-xs font-medium",
              dark ? "text-white/70" : "text-black/70",
            )}
          >
            <Contrast aria-hidden className="size-3.5" /> Compare dark modes
            <Switch checked={compareDark} onCheckedChange={setCompareDark} />
          </label>
        </div>
        <dl
          className={cn(
            "grid grid-cols-[auto_1fr] gap-x-3 border-b px-6 py-2 text-xs leading-5",
            dark ? "border-white/10 text-white/90" : "border-black/10 text-[#202124]",
          )}
        >
          <dt className={dark ? "text-white/50" : "text-black/60"}>From</dt>
          <dd className="truncate">
            {sender.name || "You"} &lt;{email || "you@example.com"}&gt; to {SAMPLE_MESSAGE.to}
          </dd>
          <dt className={dark ? "text-white/50" : "text-black/60"}>Subject</dt>
          <dd className="truncate font-medium">{SAMPLE_MESSAGE.subject}</dd>
        </dl>
        <SignatureFrame
          html={doc}
          title={`Signature preview in ${profile.label}, made with ${PRODUCT_NAME}`}
        />
      </div>
      <DarkCompare />
    </section>
  );
}
