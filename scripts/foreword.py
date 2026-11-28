"""Extract the book's foreword (PDF pages 7-9) into data/foreword.json."""
import json, os, re
from extract import D

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'data')


def lines_with_bullets(pno):
    """Like extract.page_lines, but flags the Wingdings bullet glyph and drops
    it from the text — the list markers are a font, not a character."""
    spans = []
    for b in D[pno].get_text('dict')['blocks']:
        if b['type'] == 1: continue
        for l in b['lines']:
            spans.extend(l['spans'])
    buckets = {}
    for s in spans:
        y = round(s['bbox'][1]); key = None
        for k in buckets:
            if abs(k - y) <= 2: key = k; break
        if key is None: key = y; buckets[key] = []
        buckets[key].append(s)
    out, prev = [], None
    for y in sorted(buckets):
        ss = sorted(buckets[y], key=lambda s: s['bbox'][0])
        if not ''.join(s['text'] for s in ss).strip(): continue
        real = [s for s in ss if s['text'].strip()]
        out.append(dict(
            text=''.join(s['text'] for s in ss if 'Wingdings' not in s['font']),
            bullet=any('Wingdings' in s['font'] for s in real),
            gap=(y - prev if prev is not None else 0), pno=pno))
        prev = y
    return out


lines = []
for p in (6, 7, 8):
    for ln in lines_with_bullets(p):
        t = ln['text'].strip()
        if re.fullmatch(r'[ivxlcdm]+', t.lower()) or t == 'Forword': continue
        lines.append(ln)

paras, buf, prev, bullet = [], [], None, False
for ln in lines:
    if (ln['bullet'] or (prev is not None and ln['pno'] == prev['pno'] and ln['gap'] > 17)) and buf:
        paras.append(dict(text=re.sub(r'\s+', ' ', ' '.join(buf)).strip(), bullet=bullet))
        buf, bullet = [], False
    if ln['bullet']: bullet = True
    buf.append(ln['text'].strip()); prev = ln
if buf:
    paras.append(dict(text=re.sub(r'\s+', ' ', ' '.join(buf)).strip(), bullet=bullet))

paras = [p for p in paras if p['text']]

# The site is presented by NNDYM, so the original publisher's name is left
# out: drop the paragraph that announces the temple's publication list, and
# cut the temple from the editorial sign-off.
TEMPLE = 'Shree Kutch Satsang Swaminarayan Temple'
paras = [p for p in paras if TEMPLE not in p['text'] or not p['text'].startswith('Following')]
for p in paras:
    p['text'] = re.sub(TEMPLE + r',? Kenton,? Harrow', '', p['text']).strip()
json.dump(paras, open(os.path.join(DATA, 'foreword.json'), 'w'), indent=1, ensure_ascii=False)
print('foreword paragraphs:', len(paras))
