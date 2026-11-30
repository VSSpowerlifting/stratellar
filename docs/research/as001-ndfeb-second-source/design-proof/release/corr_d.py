"""Correction D: publication metadata on the reader. s6.html -> s7.html."""
import os
S = os.path.dirname(os.path.abspath(__file__))
t = open(f'{S}/s6.html').read()
URL = 'https://stratellar.com/research/second-source-traction-magnets'
R = [
 ('<title>Qualifying a second source for traction magnets: Narva and Sumter (design proof)</title>',
  '<title>Qualifying a second source for traction magnets: Narva and Sumter</title>'),
 ('<meta name="author" content="Stratellar LLC">',
  '<meta name="author" content="Stratellar LLC"><meta name="description" content="Stratellar research AS001, published 30 November 2026. Evidence cutoff 29 November 2026.">'),
 ('/* AS001 reader design proof. Stratellar', '/* Stratellar research AS001. Stratellar'),
 ('content: "Evidence cutoff 29 November 2026";', 'content: "AS001 · Published 30 November 2026 · Evidence cutoff 29 November 2026";'),
 ('<p class="kicker">Strategy &amp; Finance · Research memo</p>', '<p class="kicker">Strategy &amp; Finance · Research memo · AS001</p>'),
 ('<footer class="p1foot"><span>Evidence cutoff 29 November 2026<br><span class="chk">See the notes on scope and sources.</span></span>',
  '<footer class="p1foot"><span>By Benjamin Yang · Published 30 November 2026<br>Evidence cutoff 29 November 2026<br><span class="chk">See the notes on scope and sources.</span></span>'),
 ('.srcnote { font-size: 8pt; color: #555b61; }',
  '.srcnote { font-size: 8pt; color: #555b61; }\n.colophon { margin-top: 14pt; padding-top: 8pt; border-top: 0.5pt solid #dbd8cf; font-size: 8pt; line-height: 11.6pt; color: #555b61; break-inside: avoid; }\n.colophon p { margin: 0 0 4pt; }\n.colophon a { color: #1f5c4d; font-weight: 500; text-decoration: underline; }'),
 ('<h3 class="sec" id="sources">',
  '<div class="colophon"><p>Stratellar research AS001. Research and writing by Benjamin Yang. Published by Stratellar LLC on 30 November 2026. Evidence cutoff 29 November 2026.</p>'
  f'<p>Suggested citation: Yang, Benjamin. “Qualifying a second source for traction magnets: Narva and Sumter.” Stratellar Research AS001, 30 November 2026. <a href="{URL}">stratellar.com/research/second-source-traction-magnets</a></p></div>\n<h3 class="sec" id="sources">'),
]
for old, new in R:
    assert t.count(old) == 1, (t.count(old), old[:70])
    t = t.replace(old, new)
open(f'{S}/s7.html', 'w').write(t)
print('ok')
