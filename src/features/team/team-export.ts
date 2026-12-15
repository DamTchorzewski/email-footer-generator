import { ASSET_BASE_URL, PRODUCT_NAME } from "@/config/product";
import type { TeamRow } from "@/lib/bulk/csv";
import type { Signature } from "@/lib/signature/schema";
import { download } from "../export/files";

/** Builds and downloads the team ZIP; JSZip loads only when someone asks for it. */
export async function downloadTeamZip(design: Signature, rows: TeamRow[]): Promise<void> {
  const { teamFiles, teamZip } = await import("@/lib/bulk/zip");
  const files = teamFiles(design, rows, {
    assetBase: ASSET_BASE_URL,
    appUrl: `${window.location.origin}/`,
    productName: PRODUCT_NAME,
  });
  download("team-signatures.zip", await teamZip(files));
}
