/**
 * Minimal, dependency-light XLSX reader: returns each named sheet as rows of
 * cell text exactly as stored (shared strings resolved, numbers as written in
 * the XML, no formula evaluation). Used only at extract time.
 */
import JSZip from "jszip";

export interface SheetGrid {
  name: string;
  rows: Array<{ r: number; cells: Record<string, string> }>;
}

const decode = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

export async function readSheets(buf: Buffer, wanted: readonly string[]): Promise<SheetGrid[]> {
  const zip = await JSZip.loadAsync(buf);
  const text = async (p: string) => {
    const f = zip.file(p);
    if (!f) throw new Error(`xlsx: missing part ${p}`);
    return f.async("string");
  };
  const ssPart = zip.file("xl/sharedStrings.xml");
  const ss = ssPart ? await ssPart.async("string") : "";
  const strings = [...ss.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => decode(t[1])).join(""),
  );
  const wb = await text("xl/workbook.xml");
  const rels = await text("xl/_rels/workbook.xml.rels");
  const relTarget = new Map<string, string>();
  for (const m of rels.matchAll(/<Relationship\b([^>]*)\/?>/g)) {
    const id = m[1].match(/\bId="([^"]+)"/)?.[1];
    const target = m[1].match(/\bTarget="([^"]+)"/)?.[1];
    if (id && target) relTarget.set(id, target.replace(/^\/?xl\//, ""));
  }
  const out: SheetGrid[] = [];
  for (const m of wb.matchAll(/<sheet\b([^>]*)\/?>/g)) {
    const name = decode(m[1].match(/\bname="([^"]*)"/)?.[1] ?? "");
    const rid = m[1].match(/\br:id="([^"]*)"/)?.[1] ?? "";
    if (!wanted.includes(name)) continue;
    const xml = await text("xl/" + relTarget.get(rid));
    const rows: SheetGrid["rows"] = [];
    for (const row of xml.matchAll(/<row\b[^>]*\br="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
      const cells: Record<string, string> = {};
      for (const c of row[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const ref = c[1].match(/\br="([A-Z]+)\d+"/)?.[1];
        if (!ref) continue;
        const inner = c[2] ?? "";
        const v = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1];
        const is = inner.match(/<is>([\s\S]*?)<\/is>/)?.[1];
        let val = v !== undefined ? decode(v) : is ? [...is.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => decode(x[1])).join("") : "";
        if (/\bt="s"/.test(c[1]) && v !== undefined) val = strings[Number(v)] ?? "";
        if (val !== "") cells[ref] = val;
      }
      if (Object.keys(cells).length) rows.push({ r: Number(row[1]), cells });
    }
    out.push({ name, rows });
  }
  for (const w of wanted) if (!out.some((s) => s.name === w)) throw new Error(`xlsx: sheet "${w}" not found`);
  return out;
}
