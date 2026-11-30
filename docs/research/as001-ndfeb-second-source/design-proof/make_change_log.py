"""Writes AS001_Design_Proof_Change_Log.md from the edit definitions, so the log cannot drift from the build."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from reader_edits import EDITS, DROP_BULLETS  # noqa: E402

MEMO = open(os.path.join(HERE, '..', 'AS001_Decision_Memo.md')).read()


def q(s):
    s = s.replace('|', '\\|').replace('\n', ' ⏎ ')
    return s.strip()


def bullet_text(prefix):
    hits = [l for l in MEMO.split('\n') if l.startswith(prefix)]
    assert len(hits) == 1, prefix
    return hits[0]


HEAD = open(os.path.join(HERE, 'change_log_head.md')).read()


def unflat(s):
    return s.replace('\\n', '\n').replace('\\t', '\t').replace('\\\\', '\\')


# edit_log.tsv is written by build_proof.py: executive-page rows, then the EDITS rows, then one row per dropped bullet.
log = [l.rstrip('\n').split('\t') for l in open(os.path.join(HERE, 'edit_log.tsv'))]
n_exec = len(log) - len(EDITS) - len(DROP_BULLETS)  # build also logs each dropped bullet
assert n_exec > 0 and all(unflat(o) == e[0] for (w, o, n), e in zip(log[n_exec:], EDITS)), 'edit_log.tsv is stale; rebuild first'
ex = ['| # | Reason | Approved memo (7a9335e) | Reader proof |', '| --- | --- | --- | --- |']
for i, (why, old, new) in enumerate(log[:n_exec], 1):
    ex.append(f'| E{i} | {q(unflat(why))} | {q(unflat(old))} | {q(unflat(new))} |')
assert '{EXEC_TABLE}' in HEAD
HEAD = HEAD.replace('{EXEC_TABLE}', '\n'.join(ex))

rows = ['| # | Reason | Approved memo (7a9335e) | Reader proof |', '| --- | --- | --- | --- |']
for i, (old, new, why) in enumerate(EDITS, 1):
    rows.append(f'| {i} | {q(why)} | {q(old)} | {q(new)} |')
drops = []
for prefix, why in DROP_BULLETS:
    drops.append(f'- **{prefix[4:-4]}** ({why}) Removed text: {q(bullet_text(prefix)[len(prefix):])}')

out = (HEAD.rstrip() + '\n\n## Text edits in the supporting analysis\n\n'
       'Each edit below is asserted by the build to match the approved memo exactly once. '
       'Every other sentence of the supporting analysis is reproduced from the memo unchanged.\n\n'
       + '\n'.join(rows) + '\n\n## Bullets removed from "Notation, open questions, and limits"\n\n' + '\n\n'.join(drops) + '\n')
open(os.path.join(HERE, 'AS001_Design_Proof_Change_Log.md'), 'w').write(out)
print('exec rows', n_exec, 'edits', len(EDITS), 'dropped bullets', len(DROP_BULLETS))
