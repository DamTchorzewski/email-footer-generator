import JSZip from "jszip";
import { shareUrl } from "../share/hash";
import { compileSignature } from "../signature/compile";
import { escapeHtml } from "../signature/escape";
import type { Signature } from "../signature/schema";
import { applyRow, fileNames, type TeamRow } from "./csv";

/**
 * The team export: one `.html` file per person, an `index.html` gallery that shows them all, and `links.csv` with
 * each person's preview link (the design with their details, in the URL hash of this app).
 */

export interface TeamFile {
  path: string;
  content: string;
}

export interface TeamExportOptions {
  assetBase: string;
  /** This app's address, for the preview links. */
  appUrl: string;
  productName: string;
}

const csvCell = (value: string) =>
  /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

export function teamFiles(
  design: Signature,
  rows: TeamRow[],
  options: TeamExportOptions,
): TeamFile[] {
  const people = rows.map((row) => applyRow(design, row));
  const names = fileNames(people.map((p) => p.person.name));
  const files: TeamFile[] = [];
  const links = ["name,email,palette,file,preview_link"];
  const cards: string[] = [];

  people.forEach((person, i) => {
    const file = `signatures/${names[i]}.html`;
    const compiled = compileSignature(person, { assetBase: options.assetBase });
    files.push({ path: file, content: compiled.document });
    const link = shareUrl(options.appUrl, person);
    links.push(
      [person.person.name, person.contact.email, person.style.palette, file, link]
        .map(csvCell)
        .join(","),
    );
    cards.push(
      `<section><h2>${escapeHtml(person.person.name)}</h2><p><a href="${escapeHtml(file)}">${escapeHtml(file)}</a> · <a href="${escapeHtml(link)}">Open in ${escapeHtml(options.productName)}</a></p><div class="sig">${compiled.fragment}</div></section>`,
    );
  });

  files.push({
    path: "index.html",
    content:
      `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n` +
      `<title>Team signatures (${people.length})</title>\n` +
      `<style>body{margin:0;padding:24px;background:#f3f4f6;font:14px/1.5 Arial,Helvetica,sans-serif;color:#1f2937}h1{font-size:20px}section{background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:16px 20px;margin:0 0 16px}h2{font-size:16px;margin:0}p{margin:4px 0 16px;color:#4b5563}</style>\n` +
      `</head>\n<body>\n<h1>Team signatures (${people.length})</h1>\n${cards.join("\n")}\n</body>\n</html>\n`,
  });
  files.push({ path: "links.csv", content: `${links.join("\r\n")}\r\n` });
  return files;
}

export async function teamZip(files: TeamFile[]): Promise<Blob> {
  const zip = new JSZip();
  for (const f of files) zip.file(f.path, f.content);
  return zip.generateAsync({ type: "blob", compression: "DEFLATE" });
}
