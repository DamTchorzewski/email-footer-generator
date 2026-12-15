import { Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ToggleGroup, ToggleItem } from "@/components/ui/toggle-group";
import { FONTS } from "@/lib/signature/fonts";
import {
  AVATAR_SHAPES,
  FONT_IDS,
  ICON_STYLES,
  MAX_WIDTH,
  type AvatarShape,
  type FontId,
  type IconStyle,
} from "@/lib/signature/schema";
import { useStudio } from "@/state/store";
import { ColorField, Group, RangeField, SwitchField } from "./fields";

const SHAPE_LABELS: Record<AvatarShape, string> = {
  square: "Square",
  rounded: "Rounded",
  circle: "Circle",
};
const ICON_LABELS: Record<IconStyle, string> = {
  brand: "Brand colours",
  dark: "Dark",
  gray: "Grey",
  light: "Light",
};

export function StyleTab() {
  const style = useStudio((s) => s.signature.style);
  const dark = useStudio((s) => s.signature.dark);
  const company = useStudio((s) => s.signature.company);
  const patch = useStudio((s) => s.patch);

  return (
    <div className="flex flex-col gap-8">
      <Group title="Colours">
        <div className="grid grid-cols-2 gap-3">
          <ColorField
            label="Accent"
            value={style.primary}
            onChange={(primary) => patch("style", { primary })}
          />
          <ColorField
            label="Text"
            value={style.text}
            onChange={(text) => patch("style", { text })}
          />
          <ColorField
            label="Secondary text"
            value={style.muted}
            onChange={(muted) => patch("style", { muted })}
          />
          <ColorField
            label="Links"
            value={style.link}
            onChange={(link) => patch("style", { link })}
          />
          <ColorField
            label="Dividers"
            value={style.divider}
            onChange={(divider) => patch("style", { divider })}
          />
        </div>
      </Group>

      <Group title="Text">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="font">Font</Label>
            <Select
              id="font"
              value={style.font}
              onChange={(e) => patch("style", { font: e.target.value as FontId })}
            >
              {FONT_IDS.map((id) => (
                <option key={id} value={id}>
                  {FONTS[id].label}
                </option>
              ))}
            </Select>
          </div>
          <RangeField
            label="Text size"
            value={style.fontSize}
            min={11}
            max={18}
            onChange={(fontSize) => patch("style", { fontSize })}
          />
        </div>
        <SwitchField
          label="Right-to-left"
          hint="For Arabic, Hebrew and other right-to-left languages."
          checked={style.rtl}
          onChange={(rtl) => patch("style", { rtl })}
        />
      </Group>

      <Group title="Photo and logo">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-dim" id="shape-label">
            Photo shape
          </span>
          <ToggleGroup
            type="single"
            aria-labelledby="shape-label"
            value={style.avatarShape}
            onValueChange={(v) => v && patch("style", { avatarShape: v as AvatarShape })}
            className="self-start"
          >
            {AVATAR_SHAPES.map((shape) => (
              <ToggleItem key={shape} value={shape}>
                {SHAPE_LABELS[shape]}
              </ToggleItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <RangeField
            label="Photo size"
            value={style.avatarSize}
            min={48}
            max={140}
            onChange={(avatarSize) => patch("style", { avatarSize })}
          />
          <RangeField
            label="Logo width"
            value={company.logoWidth}
            min={16}
            max={300}
            onChange={(logoWidth) => patch("company", { logoWidth })}
          />
          <RangeField
            label="Logo height"
            value={company.logoHeight}
            min={8}
            max={160}
            onChange={(logoHeight) => patch("company", { logoHeight })}
          />
        </div>
      </Group>

      <Group title="Icons and layout">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-dim" id="icons-label">
            Icon colours
          </span>
          <ToggleGroup
            type="single"
            aria-labelledby="icons-label"
            value={style.iconStyle}
            onValueChange={(v) => v && patch("style", { iconStyle: v as IconStyle })}
            className="self-start"
          >
            {ICON_STYLES.map((id) => (
              <ToggleItem key={id} value={id}>
                {ICON_LABELS[id]}
              </ToggleItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <RangeField
            label="Icon size"
            value={style.iconSize}
            min={14}
            max={24}
            onChange={(iconSize) => patch("style", { iconSize })}
          />
          <RangeField
            label="Spacing"
            value={style.spacing}
            min={0}
            max={32}
            onChange={(spacing) => patch("style", { spacing })}
          />
          <RangeField
            label="Width"
            value={style.width}
            min={280}
            max={MAX_WIDTH}
            step={10}
            onChange={(width) => patch("style", { width })}
          />
        </div>
      </Group>

      <Group title="Dark mode colours">
        <SwitchField
          label="Switch colours in dark mode"
          hint="Apple Mail and Outlook.com use these when the reader has dark mode on."
          checked={dark.enabled}
          onChange={(enabled) => patch("dark", { enabled })}
        />
        {dark.enabled && (
          <div className="grid grid-cols-2 gap-3">
            <ColorField
              label="Dark: accent"
              value={dark.primary}
              onChange={(primary) => patch("dark", { primary })}
            />
            <ColorField
              label="Dark: text"
              value={dark.text}
              onChange={(text) => patch("dark", { text })}
            />
            <ColorField
              label="Dark: secondary text"
              value={dark.muted}
              onChange={(muted) => patch("dark", { muted })}
            />
            <ColorField
              label="Dark: links"
              value={dark.link}
              onChange={(link) => patch("dark", { link })}
            />
            <ColorField
              label="Dark: dividers"
              value={dark.divider}
              onChange={(divider) => patch("dark", { divider })}
            />
          </div>
        )}
      </Group>
    </div>
  );
}
