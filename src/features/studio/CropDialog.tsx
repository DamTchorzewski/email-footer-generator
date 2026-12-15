import { Download, ImageUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { download } from "../export/files";

/**
 * Crops a photo from the user's computer and saves it at twice the size the signature shows it (sharp on retina
 * screens), as a PNG to host anywhere. The photo never leaves the browser: it is drawn on a canvas.
 */
export default function CropDialog({
  open,
  onOpenChange,
  width,
  height,
  round,
  title,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  width: number;
  height: number;
  round?: boolean;
  title: string;
}) {
  const [src, setSrc] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area>();

  useEffect(
    () => () => {
      if (src) URL.revokeObjectURL(src);
    },
    [src],
  );
  const onComplete = useCallback((_: Area, pixels: Area) => setArea(pixels), []);

  const save = async () => {
    if (!src || !area) return;
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, width, height);
    canvas.toBlob(
      (blob) => blob && download(`signature-image-${width}x${height}.png`, blob),
      "image/png",
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={title}
        description={`Saved as a ${width} × ${height} px PNG (twice the shown size). Host it, then paste its link.`}
      >
        <div className="flex flex-col gap-4">
          <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-line-strong bg-raised/60 px-4 py-2 text-sm font-medium hover:border-violet-soft">
            <ImageUp aria-hidden className="size-4" /> Choose a photo
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setSrc(URL.createObjectURL(file));
              }}
            />
          </label>
          {src && (
            <>
              <div className="relative h-72 overflow-hidden rounded-xl bg-bg">
                <Cropper
                  image={src}
                  crop={crop}
                  zoom={zoom}
                  aspect={width / height}
                  cropShape={round ? "round" : "rect"}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onComplete}
                />
              </div>
              <Slider
                aria-label="Zoom"
                min={1}
                max={4}
                step={0.05}
                value={[zoom]}
                onValueChange={([z]) => z && setZoom(z)}
              />
              <Button variant="primary" onClick={() => void save()} className="self-end">
                <Download aria-hidden /> Save PNG
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
