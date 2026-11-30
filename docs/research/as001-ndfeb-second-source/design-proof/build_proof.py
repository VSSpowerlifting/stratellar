"""Build the reader-facing AS001 design proof (US Letter PDF) from the approved memo at commit 7a9335e.
Usage: python3 -I build_proof.py   (run from any directory)
Writes design-proof/AS001_Design_Proof.html and .pdf next to this script. Leaves the audit copy untouched."""
import csv, html, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.dirname(HERE)
ROOT = subprocess.check_output(['git', '-C', D, 'rev-parse', '--show-toplevel'], text=True).strip()
sys.path.insert(0, HERE)
from sources import SHORT            # noqa: E402
from reader_edits import EDITS, DROP_BULLETS  # noqa: E402

COMMIT = '7a9335e'
REL = 'docs/research/as001-ndfeb-second-source/AS001_Decision_Memo.md'
MEMO = subprocess.check_output(['git', '-C', ROOT, 'show', f'{COMMIT}:{REL}'], text=True)
assert MEMO == open(os.path.join(D, 'AS001_Decision_Memo.md')).read(), 'working memo differs from 7a9335e'

SRC = list(csv.DictReader(open(os.path.join(D, 'AS001_Source_Register.csv'), newline='')))
URL2SRC = {}
for r in SRC:
    URL2SRC.setdefault(r['url'], r)
CLAIMS = {r['claim_id']: r for r in csv.DictReader(open(os.path.join(D, 'AS001_Claim_Register.csv'), newline=''))}
MEMO_LINKS = dict((i, u) for i, u in re.findall(r'\[([A-Z]{1,2}X?\d{2})\]\((http[^)]+)\)', MEMO))

MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()


def esc(s):
    return html.escape(s, quote=False)


def inline(s):
    s = esc(s)
    s = re.sub(r'\[([^\]]+)\]\((http[^)]+)\)', lambda m: f'<a href="{m.group(2)}">{m.group(1)}</a>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    assert '`' not in s and '](' not in s, s[:120]
    return s


def short_for(url):
    r = URL2SRC.get(url)
    assert r, f'URL not in source register: {url}'
    return SHORT[r['source_id']]


def sources_line(items, label='Sources'):
    """items: list of (claim_id, url) or ('', plain text). Groups claim IDs by source, in first-cited order."""
    groups, order = {}, []
    for cid, val in items:
        key = val if cid else ('TEXT', val)
        if key not in groups:
            groups[key] = []
            order.append(key)
        if cid:
            groups[key].append(cid)
    parts = []
    for key in order:
        if isinstance(key, tuple):
            parts.append(f'<span class="s">{esc(key[1])}</span>')
        else:
            ids = ', '.join(groups[key])
            parts.append(f'<span class="s"><a href="{key}">{esc(short_for(key))}</a> <span class="ids">{ids}</span></span>')
    return f'<p class="src"><span class="lbl">{label}</span> ' + '<span class="sep"> · </span>'.join(parts) + '</p>'


def evidence_items(text):
    out = []
    for it in text.split(' / '):
        it = it.strip()
        m = re.fullmatch(r'\[([^\]]+)\]\((http[^)]+)\)', it)
        out.append((m.group(1), m.group(2)) if m else ('', it))
    return out


def ids(*cids):
    out = []
    for c in cids:
        u = MEMO_LINKS[c]
        assert CLAIMS[c]['url'] == u, (c, 'claim register URL differs from memo link')
        out.append((c, u))
    return out


def M(s):
    """Approved memo text, used verbatim on the executive pages."""
    assert MEMO.count(s) >= 1, 'not in approved memo: ' + s[:90]
    return s


# ---------------------------------------------------------------- brand assets
def marker_bed(width, beds=(16, 8, 16), marker=1, gap=5, throw=13, fault=4.5, slant=7, fault_at=0.68):
    section = sum(beds) + gap * (len(beds) - 1)
    height = section + throw
    centre = width * fault_at
    fa = lambda y: centre + slant * (0.5 - y / height)
    r2 = lambda v: f'{round(v, 2):g}'
    paths = []
    y = throw
    for i, t in enumerate(beds):
        top, bot = y, y + t
        paths.append((i == marker, f'M0 {r2(top)}H{r2(fa(top) - fault / 2)}L{r2(fa(bot) - fault / 2)} {r2(bot)}H0Z'))
        y = bot + gap
    y = 0
    for i, t in enumerate(beds):
        top, bot = y, y + t
        paths.append((i == marker, f'M{r2(fa(top) + fault / 2)} {r2(top)}H{r2(width)}V{r2(bot)}H{r2(fa(bot) + fault / 2)}Z'))
        y = bot + gap
    return height, paths


def strata_band_svg(width_in, height_in, bed, marker):
    unit = height_in / 63
    gw = width_in / unit
    gh, paths = marker_bed(gw)
    body = ''.join(f'<path fill="{marker if m else bed}" d="{d}"/>' for m, d in paths)
    return (f'<svg class="strata" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {gw:.2f} {gh}" '
            f'preserveAspectRatio="none" aria-hidden="true">{body}</svg>')


LOCKUP = open(os.path.join(ROOT, 'brand/logo/stratellar-lockup-horizontal-descriptor-reversed.svg')).read()
LOCKUP = LOCKUP.replace('<svg ', '<svg class="lockup" role="img" aria-label="Stratellar, Strategic Materials Intelligence" ', 1)

# ---------------------------------------------------------------- executive pages
N_EVID = M("Neo reported on 14 September 2026 that its initial programmes had moved \"through full automotive qualification\" into commercial production for a Tier 1 EV traction-motor customer")
N_UNC1 = M("although no certificate or PPAP record appears in the documents reviewed")
N_UNC2 = M("Room for another customer is less clear: Neo reports awards from three Tier 1 motor manufacturers (one reaching 35% of completed Phase I capacity in its 2029 peak year) and an uncontracted capacity reservation for Bosch, and has not said whether any Phase 1A tonnage is uncommitted.")
N_REQ = M("Ask for a sample slot for the buyer's specification and an indicative reservation of finished-magnet capacity for 2028 and 2029.")
N_REQ2 = M("Its CEO said on 10 November that 2027 volumes will be low relative to the infrastructure, so a 2027 sample slot is a fair request. The reservation should be in finished-magnet tonnes, since Neo states Phase 1A's capacity of about 2,000 t a year in block terms.")

S_EVID = M("VAC's 16 July 2026 release says the plant has made \"mass-production-grade sintered magnets for automotive traction motors\" since 2025, an issuer statement about the grade")
S_UNC1 = M("no source reviewed confirms completed qualification for a specific Sumter customer programme")
S_UNC2 = M("e-VAC is in arbitration with the customer whose offtake VAC calls a substantial part of e-VAC's expected revenues, and its lenders agreed on 24 September 2026 to forbear on events of default arising from that customer's purported termination. Energy Fuels expects to close its acquisition of VAC as early as the first quarter of 2027, when e-VAC's US credit facility would be repaid.")
S_UNC3 = M("Energy Fuels' 13 October 8-K gives no tonnage, only capacity for new customer contracts to the extent the existing offtake does not remain in place on its existing terms.")
S_REQ = M("Ask for documented operating continuity and for written evidence of the capacity Sumter can offer under its existing commercial and financing arrangements.")
S_REQ2 = M("The continuity file should show the forbearance terms and any end date, the approvals outstanding for closing, and the plant's funding through a buyer's qualification.")

REC = M("The sourcing team should open diligence in December 2026 with Neo Performance Materials' Narva plant in Estonia and e-VAC Magnetics' Sumter plant in South Carolina, and leave the 2027 launch with its incumbent supplier. Neither plant has disclosed uncommitted 2027 capacity, and a source that starts sampling in 2027 is unlikely to reach approved serial supply before the launch. By 31 March 2027 the team must decide whether either plant deserves qualification money for 2028 and 2029 supply.")
HEADLINE = M("Open diligence with both plants now, keep the incumbent for the 2027 launch, and decide on qualification money by 31 March 2027")
BUYER = M("The decision-maker is hypothetical: the magnet-sourcing team of a Tier 1 electric-drive supplier that needs a second source of finished sintered NdFeB traction-motor magnets for a programme launching in 2027.")
INDEP = M("Independent Stratellar research. No affiliation, sponsorship, or endorsement by any company named in this memo, including Neo Performance Materials, VACUUMSCHMELZE, e-VAC Magnetics, Energy Fuels, USA Rare Earth, MP Materials, and General Motors.")
DERIV = M("The date follows from an illustrative need date of 1 October 2028 and an assumed 18 months from sample start to approved serial supply, which puts the latest viable sample start at 1 April 2027")
JUSTIFY = M("For Narva, the sample slot must start no later than 1 April 2027, the reservation must cover 2028 and 2029 in finished-magnet tonnes, and the trade review below must find no exposure that blocks the grade or route. For Sumter, one of three events must first clear the continuity risk: an arbitration settlement or award that states the capacity released or retained, completion of the Energy Fuels acquisition with the US credit facility repaid, or credible alternative financing through the qualification period. Closing settles ownership and funding, not capacity, so Sumter also needs the written capacity evidence and the same trade review. A firm tonnage allocation and approval of the buyer's own part through PPAP belong to the award stage, after qualification. Sumter's step to 4,000 t a year stays outside the base case: no source gives it a firm date or funding, and Energy Fuels' November timeline places it only around 2029.")
STOP = M("A plant that has not confirmed a sample slot and supplied the requested evidence by 31 March 2027 should be dropped from the 2028 plan. If neither has, the team should plan 2028 supply on the incumbent and reopen the question only when a trigger in the supporting material occurs. By then three outcomes that bear on the decision will be known: whether China extended its suspension of MOFCOM Announcement No. 61 of 2025 beyond 10 January 2027, whether Neo signed its Innovation Fund grant agreement, due by 23 March 2027, and whether Energy Fuels closed the VAC acquisition.")
TRADE_A = M("A grade free of dysprosium and terbium narrows the Chinese export-control review but does not settle it.")
TRADE_MID = M("On one automated reading, such magnets fall outside the annex of rare-earth items covered by MOFCOM Announcement No. 61 of 2025, and a person must confirm that reading.")
TRADE_B = M("The review must still check the grade's actual composition, including any grain-boundary diffusion with either element, the origin of each plant's equipment and process technology, and the shipment route. A terbium- or dysprosium-bearing grade reopens the review and could bring the buyer's motors within No. 61. How China will apply No. 61 after 10 January 2027, the last day of the continued suspension, is unknown. For motors assembled in Europe, a Sumter magnet enters duty-free only if, on the actual 2027 entry date, it falls in a covered tariff subcode, is determined to be of US origin, and carries the required proof of origin. Confirm the applicable rate before relying on any duty saving. Legal and customs review should settle these points before qualification money is spent.")

N_UNC1_NEW = 'No certificate or PPAP record appears in the documents reviewed.'
S_CONT_NEW = 'Continuity comes first because of the arbitration and forbearance above.'
S_CAP = M("Capacity has to be in writing because Energy Fuels' 13 October 8-K gives no tonnage, only capacity for new customer contracts to the extent the existing offtake does not remain in place on its existing terms.")
P1_DATE_OLD = M('The date follows from an illustrative need date of 1 October 2028 and an assumed 18 months from sample start to approved serial supply, which puts the latest viable sample start at 1 April 2027 (see "Timing from an illustrative 2028 need date").')
P1_DATE_NEW = 'The date follows from an illustrative 1 October 2028 need date and an assumed 18-month lead time (page 2).'
DECIDE = M("The qualification-spend decision and the slot confirmation have to come before that date")
DERIV_TAIL_NEW = ' (see \u201cTiming from an illustrative 2028 need date\u201d). ' + DECIDE + ', and diligence answers have to arrive before the decision.'
EXEC_LOG = [
    ("Narva is the more advanced plant. Neo reported ... customer, although no certificate or PPAP record appears in the documents reviewed.",
     "Evidence: \u201cNeo reported ... customer.\u201d Remaining uncertainty opens: \u201c" + N_UNC1_NEW + "\u201d \u201cNarva is the more advanced plant.\u201d moves to the request box.",
     "Page 1: the memo's request paragraph is split into evidence, uncertainty and request; the concessive clause becomes a full sentence and Stratellar's judgment is kept out of the Evidence block."),
    ("Continuity comes first because e-VAC is in arbitration with the customer ... purported termination.",
     S_CONT_NEW + " (request box; the arbitration and forbearance facts stay verbatim under Remaining uncertainty)",
     "Page 1: Sumter's facts and its request are shown separately, so the reason is restated as a pointer."),
    ("Capacity has to be in writing because Energy Fuels' 13 October 8-K gives no tonnage ...",
     "Same sentence, moved from the facts to the Sumter request box with its source (S12).",
     "Page 1: keeps the reason with the request it supports."),
    (P1_DATE_OLD,
     P1_DATE_NEW,
     "Page 1: the recommendation's last sentence is shortened; the full derivation is kept verbatim beside the stop date on page 2."),
    ("which puts the latest viable sample start at 1 April 2027 (see \"Timing from an illustrative 2028 need date\"). The qualification-spend decision and the slot confirmation have to come before that date, which sets the stop date of 31 March 2027, and diligence answers have to arrive before the decision.",
     "which puts the latest viable sample start at 1 April 2027" + DERIV_TAIL_NEW,
     "Page 2: 'which sets the stop date of 31 March 2027' dropped because the date is displayed directly above."),
    ("Evidence: [N01] / [B15] / ... (one list per paragraph)",
     "Sources lines under each block, with short source names; every claim ID kept.",
     "Pages 1-2: citations sit with the claims they support."),
    ("(no page-1 pointer)", "Open source checks are listed in the notes.",
     "Page 1 footer: replaces the memo preamble's 'The source checks listed below remain open.'"),
    ("Stratellar AS001 Decision Memo (internal draft)", "Qualifying a second source for traction magnets / Narva and Sumter / Strategy & Finance \u00b7 Research memo",
     "Reader title, subtitle and kicker set by the design brief."),
]

# Exec comparison table, verbatim from the memo
tbl_md = MEMO.split('### Narva and Sumter at 29 November 2026\n\n', 1)[1].split('\n\n', 1)[0]


def md_table(block, cls):
    rows = [r.strip() for r in block.strip().split('\n')]
    cells = lambda r: [c.strip() for c in r.strip('|').split('|')]
    head = cells(rows[0])
    out = [f'<table class="grid {cls}"><thead><tr>' + ''.join(f'<th>{inline(h)}</th>' for h in head) + '</tr></thead><tbody>']
    for r in rows[2:]:
        cs = cells(r)
        assert len(cs) == len(head), r[:80]
        tds = []
        for h, c in zip(head, cs):
            if h == 'Basis':
                c = ', '.join(f'<a href="{CLAIMS[x]["url"]}">{x}</a>' for x in [y.strip() for y in c.split(',')])
                tds.append(f'<td class="basis">{c}</td>')
            else:
                tds.append(f'<td>{inline(c)}</td>')
        tds[0] = tds[0].replace('<td', '<th scope="row"', 1).replace('</td>', '</th>')
        out.append('<tr>' + ''.join(tds) + '</tr>')
    out.append('</tbody></table>')
    return ''.join(out)


def plant(name, sub, evid, unc, req, src_e, src_u, src_r):
    return f'''<article class="plant">
<div class="ph"><h2>{name}</h2><p class="plantsub">{sub}</p></div>
<div class="pe"><h3>Evidence</h3><p>{evid}</p>{sources_line(src_e) if src_e else ''}</div>
<div class="pu"><h3>Remaining uncertainty</h3><p>{unc}</p>{sources_line(src_u) if src_u else ''}</div>
<div class="pr"><h3>First supplier request</h3><p class="req">{req}</p>{sources_line(src_r) if src_r else ''}</div>
</article>'''


cap = lambda s: s[0].upper() + s[1:]
assert N_UNC1 in MEMO and S_UNC3 == S_CAP[len('Capacity has to be in writing because '):]
narva = plant('Narva', 'Neo Performance Materials · Estonia',
              esc(N_EVID + '.'),
              esc(N_UNC1_NEW + ' ' + N_UNC2),
              esc(N_REQ) + ' <span class="why">' + esc(M('Narva is the more advanced plant.') + ' ' + N_REQ2) + '</span>',
              ids('N01', 'B15'), ids('N02', 'BX06', 'N07', 'N09'), ids('N10', 'N13'))
sumter = plant('Sumter', 'e-VAC Magnetics and VAC · South Carolina',
               esc(S_EVID + '.'),
               esc(cap(S_UNC1) + '. ' + S_UNC2),
               esc(S_REQ) + ' <span class="why">' + esc(S_CONT_NEW + ' ' + S_REQ2 + ' ' + S_CAP) + '</span>',
               ids('S03'), ids('S09', 'S08', 'S20', 'FX02', 'S22'), ids('S12'))

band_svg = strata_band_svg(8.5, 0.30, '#143029', '#1f5c4d')

EXEC = f'''
<section class="p1">
 <header class="band">
  {LOCKUP}
  <p class="kicker">Strategy &amp; Finance · Research memo</p>
  <h1>Qualifying a second source for traction magnets</h1>
  <p class="subtitle">Narva and Sumter</p>
  {band_svg}
 </header>
 <div class="p1body">
  <p class="headline">{esc(HEADLINE)}</p>
  <p class="rec">{esc(REC)} {esc(P1_DATE_NEW)}</p>
  <p class="buyer">{esc(BUYER)}</p>
  <div class="plants">{narva}{sumter}</div>
  <footer class="p1foot"><span>Evidence cutoff 29 November 2026<br><span class="chk">Open source checks are listed in the notes.</span></span><span>{esc(INDEP)}</span></footer>
 </div>
</section>
<section class="p2">
 <div class="sheetrule"></div>
 <h2 class="pagehead">The qualification decision</h2>
 <div class="stop">
  <div class="stopdate"><span class="lbl">Stop date in the illustrative sourcing scenario</span><span class="date">31 March 2027</span>
   <p class="deriv">{esc(DERIV + DERIV_TAIL_NEW)}</p></div>
  <div class="stopwhy"><h3>When to stop</h3><p>{esc(STOP)}</p>{sources_line(ids('F20', 'N15', 'S22'))}</div>
  <div class="seq"><p class="seqcap">Sequence of dates, not to scale</p><ol class="tl"><li><b>29 Nov 2026</b> Evidence cutoff</li><li><b>23 Mar 2027</b> Innovation Fund signature due</li><li class="key"><b>31 Mar 2027</b> Stop date: decide on qualification money</li><li><b>1 Apr 2027</b> Latest viable sample start (18-month assumption)</li><li><b>1 Oct 2028</b> Illustrative need date</li></ol></div>
 </div>
 <h3>What would justify qualification money</h3>
 <p>{esc(JUSTIFY)}</p>{sources_line(ids('S22', 'S05', 'SX02', 'S13'))}
 <h3>Narva and Sumter at 29 November 2026</h3>
 {md_table(tbl_md, 'cmp')}
 <h3>Trade conditions on either route</h3>
 <p>{esc(TRADE_A + ' ' + TRADE_MID + ' ' + TRADE_B)}</p>{sources_line(ids('FX11', 'F20', 'PX12', 'P21'))}
</section>
'''
# Every executive-page departure from verbatim memo text is listed in EXEC_LOG and written to the change log.

# ---------------------------------------------------------------- supporting analysis
supp = MEMO.split('## Supporting material\n', 1)[1]
EDIT_LOG = []
for old, new, why in EDITS:
    n = supp.count(old)
    assert n == 1, (n, old[:80])
    supp = supp.replace(old, new)
    EDIT_LOG.append((old, new, why))
lines = supp.split('\n')
for start, why in DROP_BULLETS:
    hit = [l for l in lines if l.startswith(start)]
    assert len(hit) == 1, start
    lines.remove(hit[0])
    EDIT_LOG.append((hit[0], '', 'Bullet removed: ' + why))
assert '`' not in '\n'.join(lines), [l[:60] for l in lines if '`' in l]


def convert(lines):
    out, i = [], 0
    while i < len(lines):
        l = lines[i]
        if not l.strip():
            i += 1
            continue
        if l.startswith('#### '):
            out.append(f'<h4>{inline(l[5:])}</h4>')
        elif l.startswith('### '):
            out.append(f'<h3 class="sec">{inline(l[4:])}</h3>')
        elif l.startswith('|'):
            blk = []
            while i < len(lines) and lines[i].startswith('|'):
                blk.append(lines[i])
                i += 1
            head = blk[0]
            cls = 'june' if head.startswith('| Question') else 'lead' if 'Assumed lead time' in head else 'hyp'
            out.append(md_table('\n'.join(blk), cls))
            continue
        elif l.startswith('- '):
            items = []
            while i < len(lines) and lines[i].startswith('- '):
                body = lines[i][2:]
                m = re.search(r' Evidence: ((?:\[[^\]]+\]\(http[^)]+\)(?: / )?)+)$', body)
                if m:
                    body = body[:m.start()]
                    items.append(f'<li>{inline(body)}' + sources_line(evidence_items(m.group(1))).replace('<p class="src">', '<span class="src li">').replace('</p>', '</span>') + '</li>')
                else:
                    items.append(f'<li>{inline(body)}</li>')
                i += 1
            out.append('<ul>' + ''.join(items) + '</ul>')
            continue
        elif re.match(r'\d+\. ', l):
            items = []
            while i < len(lines) and re.match(r'\d+\. ', lines[i]):
                body = inline(re.sub(r'^\d+\. ', '', lines[i]))
                items.append(f'<li>{body}</li>')
                i += 1
            out.append('<ol class="q">' + ''.join(items) + '</ol>')
            continue
        elif l.startswith('Evidence: '):
            out.append(sources_line(evidence_items(l[len('Evidence: '):])))
        else:
            out.append(f'<p>{inline(l)}</p>')
        i += 1
    return '\n'.join(out)


SUPP = convert(lines)

MONTHS_RE = 'January|February|March|April|May|June|July|August|September|October|November|December'


def typo(h):
    """Keep dates, document numbers, 'e-VAC' and Chinese limb labels from breaking across lines (text nodes only)."""
    parts = re.split(r'(<[^>]+>)', h)
    for i, t in enumerate(parts):
        if i % 2:
            continue
        t = re.sub(rf'\b(\d{{1,2}}) ({MONTHS_RE})( \d{{4}})?', lambda m: m.group(1) + '\u00a0' + m.group(2) + (('\u00a0' + m.group(3)[1:]) if m.group(3) else ''), t)
        t = re.sub(rf'\b({MONTHS_RE}) (\d{{4}})', '\\1\u00a0\\2', t)
        t = re.sub(r'\bNo\. (\d)', 'No.\u00a0\\1', t)
        t = re.sub(r'\b(limb) ?(一 ?（[一二三]）)', lambda m: '<span class="zh" lang="zh">' + m.group(1) + '\u00a0' + m.group(2).replace(' ', '') + '</span>', t)
        t = t.replace('e-VAC', '<span class="nw">e-VAC</span>')
        parts[i] = t
    return ''.join(parts)


EXEC = typo(EXEC)
SUPP = typo(SUPP)

# ---------------------------------------------------------------- source list
cited = {}
# Collect every link in the proof and the claim IDs shown against it
linkre = re.compile(r'<a href="([^"]+)">([^<]+)</a>(?: <span class="ids">([^<]+)</span>)?')
for url, text, idl in linkre.findall(EXEC + SUPP):
    url = html.unescape(url)
    cited.setdefault(url, set())
    if re.fullmatch(r'[A-Z]{1,2}X?\d{2}', text):
        cited[url].add(text)
    if idl:
        cited[url].update(x.strip() for x in idl.split(','))


def fmt_date(d):
    y, m, dd = d.split('-')
    return f'{int(dd)} {MONTHS[int(m) - 1]} {y}'


rows = []
for url in sorted(cited, key=lambda u: SHORT[URL2SRC[u]['source_id']].lower()):
    r = URL2SRC[url]
    issuer = re.sub(r'\s*\(.*$', '', r['issuer'])
    idl = ', '.join(sorted(cited[url])) or 'Cited in text'

    rows.append(f'<li><span class="nm"><a href="{esc(url)}">{esc(SHORT[r["source_id"]])}</a></span>'
                f'<span class="is">{esc(issuer)} · {fmt_date(r["document_date"])}</span>'
                f'<span class="cl">{idl}</span></li>')
SRCLIST = ('<h3 class="sec" id="sources">Sources</h3><p class="srcnote">Each source is listed once with the claim IDs '
           'that cite it, or as cited in text where the memo links it without an ID. Dates are document dates.</p><ol class="srclist">' + ''.join(rows) + '</ol>')

CSS = open(os.path.join(HERE, 'proof.css')).read()
DOC = f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Qualifying a second source for traction magnets: Narva and Sumter (design proof)</title>
<meta name="author" content="Stratellar LLC"><style>{CSS}</style></head><body>
{EXEC}
<section class="supp">
<div class="sheetrule"></div>
<h2 class="pagehead">Supporting analysis</h2>
{SUPP}
{SRCLIST}
</section></body></html>'''

out_html = os.path.join(HERE, 'AS001_Design_Proof.html')
out_pdf = os.path.join(HERE, 'AS001_Design_Proof.pdf')
open(out_html, 'w').write(DOC)

with open(os.path.join(HERE, 'edit_log.tsv'), 'w') as f:
    for old, new, why in EXEC_LOG + EDIT_LOG:
        flat = lambda s: s.replace('\\', '\\\\').replace('\t', '\\t').replace('\n', '\\n')
        f.write(f'{flat(why)}\t{flat(old)}\t{flat(new)}\n')

chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
with tempfile.TemporaryDirectory() as prof:
    subprocess.run([chrome, '--headless', '--disable-gpu', '--no-pdf-header-footer', '--no-first-run',
                    f'--user-data-dir={prof}', '--virtual-time-budget=15000', f'--print-to-pdf={out_pdf}',
                    'file://' + out_html], check=True, capture_output=True)
print('wrote', out_pdf, 'sources listed:', len(rows), 'edits:', len(EDIT_LOG))
