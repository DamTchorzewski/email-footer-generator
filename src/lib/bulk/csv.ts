import Papa from "papaparse";
import { mailtoHref, safeUrl } from "../signature/url";
import { applyPalette, PALETTES } from "../signature/palettes";
import { SOCIAL_IDS, type Signature } from "../signature/schema";

/**
 * The team CSV: one row per person. Each filled cell replaces the matching field of the current design; empty
 * cells keep the design's value, so the company, the colours and the CTA stay the same for everyone. An optional
 * `palette` cell gives that person one of the ready palettes (a team per department, for example).
 */

const PERSON = {
  name: "name",
  title: "title",
  department: "department",
  pronouns: "pronouns",
  avatar_url: "avatarUrl",
} as const;
const CONTACT = {
  email: "email",
  phone: "phone",
  mobile: "mobile",
  website: "website",
  address: "address",
} as const;

export const TEAM_COLUMNS = [
  ...Object.keys(PERSON),
  ...Object.keys(CONTACT),
  ...SOCIAL_IDS,
  "palette",
] as readonly string[];

/** A palette cell may hold the id (`ocean`) or the name (`Ocean blue`), in any case. */
export function paletteFromCell(value: string): string | undefined {
  const v = value.trim().toLowerCase();
  return PALETTES.find((p) => p.id === v || p.label.toLowerCase() === v)?.id;
}

/** The most rows one file may hold: a bigger team can split its list. */
export const MAX_ROWS = 500;

export interface TeamRow {
  /** The line in the file (the header is line 1). */
  line: number;
  values: Record<string, string>;
}

export interface RowProblem {
  line: number;
  message: string;
}

export interface TeamCsv {
  rows: TeamRow[];
  /** Rows left out, with the reason in plain words. */
  problems: RowProblem[];
  /** Columns the file has that the app does not use. */
  ignoredColumns: string[];
}

/** Other names people give the columns. */
const ALIASES: Record<string, string> = {
  full_name: "name",
  job_title: "title",
  position: "title",
  e_mail: "email",
  mail: "email",
  avatar: "avatar_url",
  photo: "avatar_url",
  www: "website",
  twitter: "x",
};

const normalize = (header: string) => {
  const key = header
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  return ALIASES[key] ?? key;
};

/** A file to download and fill in: the header and two invented people. */
export function teamCsvTemplate(): string {
  const rows: Record<string, string>[] = [
    {
      name: "Maya Lindqvist",
      title: "Head of Product Design",
      department: "Design Studio",
      pronouns: "she/her",
      email: "maya@example.com",
      phone: "+48 22 100 20 30",
      linkedin: "https://www.linkedin.com/in/example-maya",
      palette: "",
    },
    {
      name: "Tomasz Wrona",
      title: "Account Manager",
      department: "Sales",
      email: "tomasz@example.com",
      mobile: "+48 600 300 400",
      palette: "ocean",
    },
  ];
  return Papa.unparse({
    fields: [...TEAM_COLUMNS],
    data: rows.map((r) => TEAM_COLUMNS.map((c) => r[c] ?? "")),
  });
}

export function parseTeamCsv(text: string): TeamCsv {
  const result = Papa.parse<Record<string, string>>(text.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: normalize,
  });
  const fields = result.meta.fields ?? [];
  const ignoredColumns = fields.filter((f) => f && !TEAM_COLUMNS.includes(f));
  const rows: TeamRow[] = [];
  const problems: RowProblem[] = [];

  if (!fields.includes("name")) {
    return {
      rows,
      problems: [{ line: 1, message: 'The first line needs a "name" column.' }],
      ignoredColumns,
    };
  }

  result.data.forEach((raw, i) => {
    const line = i + 2;
    const values: Record<string, string> = {};
    for (const column of TEAM_COLUMNS) {
      const v = raw[column];
      if (typeof v === "string" && v.trim()) values[column] = v.trim();
    }
    if (!values.name) {
      problems.push({ line, message: "No name." });
      return;
    }
    if (values.email && !mailtoHref(values.email)) {
      problems.push({ line, message: `"${values.email}" is not an e-mail address.` });
      return;
    }
    for (const column of ["avatar_url", "website", ...SOCIAL_IDS.filter((s) => s !== "whatsapp")]) {
      const v = values[column];
      if (v && !safeUrl(v)) {
        problems.push({ line, message: `The ${column.replace("_", " ")} link is not valid.` });
        return;
      }
    }
    if (values.palette && !paletteFromCell(values.palette)) {
      problems.push({
        line,
        message: `Unknown palette "${values.palette}". Use one of: ${PALETTES.map((x) => x.id).join(", ")}.`,
      });
      return;
    }
    if (rows.length >= MAX_ROWS) {
      problems.push({ line, message: `Over ${MAX_ROWS} people: split the file.` });
      return;
    }
    rows.push({ line, values });
  });

  for (const error of result.errors) {
    if (error.code === "TooFewFields" || error.code === "TooManyFields") continue;
    problems.push({ line: (error.row ?? 0) + 2, message: "This line could not be read." });
  }
  return { rows, problems, ignoredColumns };
}

/** The design with one person's details: filled cells win, empty cells keep the design's value. */
export function applyRow(design: Signature, row: TeamRow): Signature {
  const v = row.values;
  const person = { ...design.person };
  for (const [column, key] of Object.entries(PERSON)) {
    if (v[column]) person[key] = v[column];
  }
  const contact = { ...design.contact };
  for (const [column, key] of Object.entries(CONTACT)) {
    if (v[column]) contact[key] = v[column];
  }
  const social = { ...design.social };
  for (const id of SOCIAL_IDS) {
    if (v[id]) social[id] = v[id];
  }
  const withPalette = v.palette ? applyPalette(design, paletteFromCell(v.palette) ?? "") : design;
  return { ...withPalette, person, contact, social };
}

/** `Maya Lindqvist` → `maya-lindqvist`; a number is added when two people share a name. */
export function fileNames(names: string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((name) => {
    const base =
      name
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/ł/g, "l")
        .replace(/Ł/g, "L")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "signature";
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  });
}
