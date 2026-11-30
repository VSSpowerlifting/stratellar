// J6 counterparty-map — an unweighted ego network around one focal entity.
// Equal spokes encode declared links to one focal entity, never flow or value.
import { arr, obj, str } from "../contract";
import { maxItems, minItems, uniqueLabels } from "../integrity";
import { C, MARK, TYPE, textWidth } from "../primitives";
import type { Renderer } from "../types";

/** Greedy word-wrap line count with the shared width estimate (local helper; see shared_helper_requests). */
function wrapLines(text: string, pt: number, w: number, bold = false): number {
  let lines = 1;
  let cur = 0;
  const space = textWidth(" ", pt, bold);
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const ww = textWidth(word, pt, bold);
    if (cur > 0 && cur + space + ww > w) {
      lines += 1;
      cur = ww;
    } else {
      cur += (cur > 0 ? space : 0) + ww;
    }
  }
  return lines;
}

interface CounterpartyData {
  hub: string;
  relationship: string;
  parties: { label: string; role: string }[];
}
export const counterpartyMap: Renderer<CounterpartyData> = {
  id: "counterparty-map",
  parse(raw) {
    const d = obj(raw, "data");
    return { hub: str(d.hub, "data.hub"), relationship: str(d.relationship, "data.relationship"), parties: arr(d.parties, "data.parties").map((v, i) => {
      const p = obj(v, `data.parties[${i}]`);
      return { label: str(p.label, `data.parties[${i}].label`), role: str(p.role, `data.parties[${i}].role`) };
    }) };
  },
  check(d) {
    const issues = [...minItems(d.parties.length, 4, "counterparties"), ...maxItems(d.parties.length, 8, "counterparties"), ...uniqueLabels([d.hub, ...d.parties.map((p) => p.label)], "entities")];
    for (const p of d.parties) if (p.label.length > 28 || p.role.length > 44) issues.push({ rule: "label-length", message: `${p.label}: use a label of at most 28 characters and a role of at most 44` });
    if (d.hub.length > 28) issues.push({ rule: "label-length", message: "hub label exceeds 28 characters" });
    return issues;
  },
  render(h, d) {
    const a = h.area;
    const lines = wrapLines;
    // The declared meaning of every link, stated once as a caption above the map.
    h.text("link-meaning", "legend", d.relationship, {
      x: a.x, y: a.y, w: a.w, h: 0.26, fontSize: TYPE.axis, color: C.muted, valign: "top",
    });
    // A calm ego network: one plain hub rectangle in the focus colour, counterparties in two
    // aligned columns, each name standing on a short rule with its role beneath, and one
    // equal-weight spoke from each rule's inner end to the middle of the hub's side.
    // Columns, order and spoke length carry no meaning.
    const spokeW = Math.max(0.5, a.w * 0.1 - (a.w < 10 ? 0.38 : 0));
    const colFor = (hw: number) => (a.w - hw - 2 * spokeW) / 2;
    // textWidth runs about 8% wide of the rendered Archivo, so wrap tests allow for it.
    const roleWrap = (pt: number, cw: number) => Math.max(...d.parties.map((p) => lines(p.role, pt, cw * 1.08)));
    // Roles should sit on one line where possible: in a narrow area the hub narrows first
    // (its name wraps inside the rectangle), then roles drop to the 11 pt floor.
    let hubW = Math.min(2.8, a.w * 0.24);
    if (roleWrap(TYPE.label, colFor(hubW)) > 1) hubW = Math.max(1.6, Math.min(hubW, a.w * 0.2));
    const colW = colFor(hubW);
    const rolePt = roleWrap(TYPE.label, colW) > 1 ? TYPE.axis : TYPE.label;
    const hubLines = lines(d.hub, 16, hubW - 0.3, true);
    const hubH = 0.42 + hubLines * 0.27;
    const y0 = a.y + 0.44;
    const y1 = a.y + a.h;
    const cx = a.x + a.w / 2;
    const cy = (y0 + y1) / 2;
    const nameLines = Math.max(...d.parties.map((p) => lines(p.label, TYPE.value, colW, true)));
    const roleLines = roleWrap(rolePt, colW);
    const nameH = nameLines * 0.22;
    const roleH = roleLines * (rolePt / 60);
    const nLeft = Math.ceil(d.parties.length / 2);
    const sides = [d.parties.slice(0, nLeft), d.parties.slice(nLeft)];
    const need = nameH + roleH + 0.2;
    const edge = (name: string, x1: number, y1: number, x2: number, y2: number) =>
      h.line(name, "data", {
        x: x1, y: Math.min(y1, y2), w: x2 - x1, h: Math.abs(y2 - y1), flipV: y2 < y1,
        line: { color: C.borderStrong, width: 0.75 },
      });
    // One pitch for both columns, set by the fuller side and kept inside the area, so rows on
    // the two sides share a rhythm (an odd count interleaves symmetrically about the hub).
    const rows = Math.max(1, sides[0].length - 1);
    const pitch = Math.max(need, Math.min(1.05, (y1 - y0 - 0.15 - nameH - roleH) / rows));
    let idx = 0;
    sides.forEach((side, s) => {
      const m = side.length;
      // Centre each side's block (names above the rules, roles below), not the rules themselves.
      const mid = cy + (nameH - roleH) / 2;
      const right = s === 1;
      // Rules on one side share a length sized to that side's longest name or role, so the
      // inner ends align at the spokes and no rule runs on as an empty form line.
      const ruleW = Math.min(colW, Math.max(...side.map((p) => Math.max(
        textWidth(p.label, TYPE.value, true), textWidth(p.role, rolePt)))) + 0.1);
      const colX = right ? a.x + a.w - colW : a.x;
      const inner = right ? colX : colX + colW;
      const ruleX = right ? inner : inner - ruleW;
      const hubSide = right ? cx + hubW / 2 : cx - hubW / 2;
      side.forEach((p, j) => {
        const i = idx++;
        const ry = mid + (j - (m - 1) / 2) * pitch;
        h.line(`party-rule-${i}`, "data", { x: ruleX, y: ry, w: ruleW, h: 0, line: { color: C.borderStrong, width: 0.75 } });
        if (right) edge(`link-${i}`, hubSide, cy, inner, ry);
        else edge(`link-${i}`, inner, ry, hubSide, cy);
        h.text(`party-${i}`, "label", p.label, {
          x: colX, y: ry - nameH - 0.05, w: colW, h: nameH, fontSize: TYPE.value, bold: true, color: C.ink,
          align: right ? "left" : "right", valign: "bottom",
        });
        h.text(`party-role-${i}`, "label", p.role, {
          x: colX, y: ry + 0.05, w: colW, h: roleH, fontSize: rolePt, color: C.muted,
          align: right ? "left" : "right", valign: "top",
        });
      });
    });
    h.shape("hub", "data", h.shapes.rect, {
      x: cx - hubW / 2, y: cy - hubH / 2, w: hubW, h: hubH, fill: { color: MARK.focus }, line: { color: MARK.focus, width: 0 },
    });
    h.text("hub-label", "label", d.hub, {
      x: cx - hubW / 2 + 0.15, y: cy - hubH / 2, w: hubW - 0.3, h: hubH, fontSize: 16, bold: true, color: C.plate,
      align: "center", valign: "middle",
    });
  },
};
