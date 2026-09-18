import json, os, re, unicodedata

import docx_kirtan

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'data')

RAW = json.load(open(os.path.join(HERE, 'kirtans.raw.json')))

def slugify(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    s = re.sub(r"[’'`]", '', s).lower()
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return s

# The body text column ends at x≈366; a line stopping well short of it has
# ended its paragraph rather than wrapped.
RIGHT_MARGIN = 366
ENDS_SENTENCE = re.compile(r'[.!?\u201d\u2019"]\s*$')

def paras(lines):
    """Join prose lines into paragraphs using blank-line gaps, and — across a
    page break, where no gap survives — a short final line ending a sentence."""
    out, buf, prev = [], [], None
    for ln in lines:
        brk = False
        if prev is not None:
            if ln['pno'] != prev['pno']:
                brk = (prev['bbox'][2] < RIGHT_MARGIN - 25
                       and bool(ENDS_SENTENCE.search(prev['text'].strip())))
            elif ln['gap'] > 17:
                brk = True
        if brk and buf: out.append(' '.join(buf)); buf = []
        buf.append(ln['text'].strip()); prev = ln
    if buf: out.append(' '.join(buf))
    return [re.sub(r'\s+', ' ', p).strip() for p in out if p.strip()]

def stanzas(lines):
    """Group verse lines into stanzas, closing on a trailing (n)."""
    out, buf = [], []
    for ln in lines:
        t = re.sub(r'[ \t]+', ' ', ln['text'].strip())
        if not t: continue
        buf.append(t)
        if re.search(r'\(\s*\d+(\s*[-–]\s*\d+)?\s*\)\s*$', t):
            out.append(buf); buf = []
    if buf: out.append(buf)
    return out

books = []
for k in RAW:
    parts, cur = [], None
    def newpart():
        p = dict(label=None, raag=None, english=[], gujarati=[], leela=[], arth=[])
        parts.append(p); return p
    for b in k['blocks']:
        t = b['type']
        key = {'leela': 'leela', 'arth': 'arth', 'guj': 'gujarati',
               'english': 'english', 'raag': 'raag'}[t]
        if cur is None or (key == 'raag' and cur['raag']) or (key != 'raag' and cur[key]):
            cur = newpart()
        if t == 'raag':
            cur['raag'] = b['raag']
            cur['label'] = re.sub(r'\s*[:\)]\s*$', '', b['label']).strip()
        elif t == 'guj':
            cur['gujarati'] = b['images']
        elif t == 'english':
            cur['english'] = stanzas(b['lines'])
        else:
            cur[key] = paras(b['lines'])

    raags = [p['raag'] for p in parts if p['raag']]
    books.append(dict(
        n=k['n'], slug=slugify(k['indexTitle']), title=k['indexTitle'],
        altTitle=k['title'], author=k['author'], form=None, image=None,
        bookPage=k['bookPage'],
        raags=sorted(set(raags), key=raags.index), parts=parts,
    ))

# Sources outside the book append after the indexed 55, keeping their numbers.
extra = docx_kirtan.build()
extra.update(n=len(books) + 1, slug=slugify(extra['title']))
books.append(extra)

for b in books:
    b['searchText'] = ' '.join(
        [b['title'], b['altTitle'], b['author'] or '', b['form'] or '']
        + [l for p in b['parts'] for st in p['english'] for l in st]
    ).lower()

json.dump(books, open(os.path.join(DATA, 'kirtans.json'), 'w'), indent=1, ensure_ascii=False)

S = json.load(open(os.path.join(HERE, 'santos.raw.json')))
for s in S:
    s['name'] = s['name'].replace('Premamand', 'Premanand')
    s['slug'] = slugify(s['name'])
    s['short'] = s['name'].replace('Sadguru ', '')
json.dump(S, open(os.path.join(DATA, 'santos.json'), 'w'), indent=1, ensure_ascii=False)

print('kirtans', len(books), 'santos', len(S))
for b in books[:2] + books[-1:]:
    print(b['n'], b['slug'], '|', b['author'] or b['form'], '| raags', b['raags'],
          '| parts', len(b['parts']),
          '| stanzas', sum(len(p['english']) for p in b['parts']))
