import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { signatureFromHash } from "../share/hash";
import { sampleSignature } from "../signature/schema";
import { applyRow, fileNames, parseTeamCsv, TEAM_COLUMNS, teamCsvTemplate } from "./csv";
import { teamFiles, teamZip } from "./zip";

const design = sampleSignature("https://cdn.example.com/public");
const options = {
  assetBase: "https://cdn.example.com/public",
  appUrl: "https://app.example.com/",
  productName: "Footmark",
};

describe("team CSV", () => {
  it("reads its own template", () => {
    const csv = parseTeamCsv(teamCsvTemplate());
    expect(csv.problems).toEqual([]);
    expect(csv.ignoredColumns).toEqual([]);
    expect(csv.rows.map((r) => r.values.name)).toEqual(["Maya Lindqvist", "Tomasz Wrona"]);
    expect(teamCsvTemplate().split(/\r?\n/)[0]).toBe(TEAM_COLUMNS.join(","));
  });

  it("accepts loose headers, aliases, a BOM and quoted commas", () => {
    const csv = parseTeamCsv(
      '\uFEFFName,E-mail,Job Title,Extra\n"Ola, Jr.",ola@example.com,CEO,x\n',
    );
    expect(csv.rows[0]?.values).toEqual({
      name: "Ola, Jr.",
      email: "ola@example.com",
      title: "CEO",
    });
    expect(csv.ignoredColumns).toEqual(["extra"]);
  });

  it("lists rows it leaves out, with the line", () => {
    const csv = parseTeamCsv(
      "name,email,linkedin\n,a@example.com,\nBo,not-an-address,\nCy,c@example.com,javascript:alert(1)\nDi,,\n",
    );
    expect(csv.rows.map((r) => r.values.name)).toEqual(["Di"]);
    expect(csv.problems.map((p) => p.line)).toEqual([2, 3, 4]);
  });

  it("needs a name column", () => {
    const csv = parseTeamCsv("email\na@example.com\n");
    expect(csv.rows).toEqual([]);
    expect(csv.problems[0]?.message).toMatch(/name/);
  });

  it("overrides only the filled fields", () => {
    const person = applyRow(design, { line: 2, values: { name: "Bo", mobile: "+48 1" } });
    expect(person.person.name).toBe("Bo");
    expect(person.contact.mobile).toBe("+48 1");
    expect(person.contact.email).toBe(design.contact.email);
    expect(person.company).toEqual(design.company);
  });

  it("makes safe, unique file names", () => {
    expect(fileNames(["Łukasz Żółć", "Ann Lee", "Ann Lee", "!!!"])).toEqual([
      "lukasz-zolc",
      "ann-lee",
      "ann-lee-2",
      "signature",
    ]);
  });
});

describe("team ZIP", () => {
  const { rows } = parseTeamCsv(teamCsvTemplate());

  it("has a file per person, a gallery and the preview links", () => {
    const files = teamFiles(design, rows, options);
    expect(files.map((f) => f.path)).toEqual([
      "signatures/maya-lindqvist.html",
      "signatures/tomasz-wrona.html",
      "index.html",
      "links.csv",
    ]);
    expect(files[1]?.content).toContain("Tomasz Wrona");
    expect(files[2]?.content).toContain("Team signatures (2)");
    const links = files[3]?.content.trim().split("\r\n") ?? [];
    expect(links[0]).toBe("name,email,palette,file,preview_link");
    const link = links[2]?.split(",").at(-1) ?? "";
    expect(signatureFromHash(new URL(link).hash)?.person.name).toBe("Tomasz Wrona");
  });

  it("zips the files", async () => {
    const blob = await teamZip(teamFiles(design, rows, options));
    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    expect(Object.keys(zip.files).filter((f) => !zip.files[f]?.dir)).toHaveLength(4);
    expect(await zip.file("links.csv")?.async("string")).toContain("maya@example.com");
  });
});
