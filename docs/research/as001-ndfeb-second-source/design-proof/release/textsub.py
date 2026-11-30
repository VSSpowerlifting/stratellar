"""Plain-text substitution on proof HTML: match text across inline nw/zh spans and nbsp, replace with typo(esc(new))."""
import re, html

MONTHS_RE = 'January|February|March|April|May|June|July|August|September|October|November|December'
INLINE_OK = re.compile(r'</?span(?: class="(?:nw|zh)"(?: lang="zh")?)?>$')


def typo(h):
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


def f(s):
    return typo(html.escape(s, quote=False))


def index(src, start=0):
    """Stripped text (entities decoded, nbsp->space) and a map from each char to its src offset."""
    txt, pos = [], []
    for m in re.finditer(r'<[^>]+>|[^<]+', src[start:]):
        if m.group().startswith('<'):
            tn = re.match(r'</?(\w+)', m.group())
            if not tn or tn.group(1).lower() not in ('a', 'span', 'strong', 'b', 'em', 'i', 'sup', 'sub'):
                txt.append('\n')
                pos.append(start + m.start())
            continue
        s = m.group()
        # decode entities char-by-char keeping offsets
        i = 0
        base = start + m.start()
        while i < len(s):
            if s[i] == '&':
                e = re.match(r'&(#\d+|#x[0-9a-f]+|\w+);', s[i:])
                if e:
                    txt.append(html.unescape(e.group()))
                    pos.append(base + i)
                    i += len(e.group())
                    continue
            c = s[i]
            txt.append(' ' if c == '\u00a0' else c)
            pos.append(base + i)
            i += 1
    return ''.join(txt), pos


def sub(src, old, new, start=0, allow_tags=False, log=None):
    old_n = old.replace('\u00a0', ' ')
    txt, pos = index(src, start)
    hits = [m.start() for m in re.finditer(re.escape(old_n), txt)]
    if len(hits) != 1:
        raise AssertionError(f'{len(hits)} hits for: {old[:120]!r}')
    a = pos[hits[0]]
    last = pos[hits[0] + len(old_n) - 1]
    # end just after the last char (entity-aware)
    m = re.match(r'&(#\d+|#x[0-9a-f]+|\w+);', src[last:])
    b = last + (len(m.group()) if m else 1)
    # widen to swallow an nw/zh span that the match starts or ends inside
    seg = src[a:b]
    # if we are inside an open inline span at a, and it closes within seg, extend a to the span start
    pre = src[:a]
    op = re.search(r'<span class="(?:nw|zh)"(?: lang="zh")?>([^<]*)$', pre)
    if op:
        a = op.start()
    post = src[b:]
    cl = re.match(r'([^<]*)</span>', post)
    if cl and re.search(r'<span class="(?:nw|zh)"(?: lang="zh")?>[^<]*$', src[a:b]):
        b += len(cl.group())
    seg = src[a:b]
    for t in re.findall(r'<[^>]+>', seg):
        if not INLINE_OK.match(t) and not allow_tags:
            raise AssertionError(f'tag {t} inside: {old[:100]!r}')
    if log is not None:
        log.append((old, new))
    return src[:a] + f(new) + src[b:]
