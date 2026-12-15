import { Crop } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { safeUrl } from "@/lib/signature/url";
import { localizeAssets } from "../useCompiled";
import { TextField } from "./fields";

const CropDialog = lazy(() => import("./CropDialog"));

type Check =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "ok"; width: number; height: number }
  | { state: "bad" };

/** Loads the image the way a mail client will, and reports whether it works and its real size. */
function useImageCheck(url: string): Check {
  const safe = safeUrl(url);
  const src = /^https?:/.test(safe) ? safe : "";
  const [result, setResult] = useState<{ src: string; check: Check }>();
  useEffect(() => {
    if (!src) return;
    let live = true;
    const timer = setTimeout(() => {
      const img = new Image();
      img.onload = () => {
        if (live)
          setResult({
            src,
            check: { state: "ok", width: img.naturalWidth, height: img.naturalHeight },
          });
      };
      img.onerror = () => {
        if (live) setResult({ src, check: { state: "bad" } });
      };
      img.src = localizeAssets(src, window.location.origin);
    }, 400);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [src]);
  if (!src) return { state: "idle" };
  return result?.src === src ? result.check : { state: "loading" };
}

export function ImageField({
  label,
  value,
  onChange,
  shownWidth,
  shownHeight,
  round,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** The size the signature shows the image at: the cropper makes a file twice as big. */
  shownWidth: number;
  shownHeight: number;
  round?: boolean;
}) {
  const check = useImageCheck(value);
  const [cropOpen, setCropOpen] = useState(false);
  const insecure = /^http:/i.test(value.trim());
  const base64 = /^data:/i.test(value.trim());

  let hint: string;
  let invalid = false;
  if (base64) {
    hint = "Pasted image data is blocked by Gmail and Outlook. Use a link to a hosted image.";
    invalid = true;
  } else if (check.state === "bad") {
    hint = "This image does not load. Check the link.";
    invalid = true;
  } else if (check.state === "ok") {
    const sharp = check.width >= shownWidth * 2;
    hint = `Loads: ${check.width} × ${check.height} px.${sharp ? " Sharp on retina screens." : ` For sharp retina screens use at least ${shownWidth * 2} px wide.`}`;
  } else if (check.state === "loading") {
    hint = "Checking the image…";
  } else {
    hint = "A link to an image on the web (https). Nothing is uploaded.";
  }
  if (insecure && !invalid) hint += " Use https: some clients block plain http images.";

  return (
    <div className="flex flex-col gap-2">
      <TextField
        label={label}
        value={value}
        onChange={onChange}
        type="url"
        placeholder="https://"
        hint={hint}
        invalid={invalid}
      />
      <Button size="sm" variant="ghost" className="self-start" onClick={() => setCropOpen(true)}>
        <Crop aria-hidden /> Crop and resize a photo from your computer
      </Button>
      {cropOpen && (
        <Suspense fallback={null}>
          <CropDialog
            open={cropOpen}
            onOpenChange={setCropOpen}
            width={shownWidth * 2}
            height={shownHeight * 2}
            round={round}
            title={`Crop ${label.toLowerCase()}`}
          />
        </Suspense>
      )}
    </div>
  );
}
