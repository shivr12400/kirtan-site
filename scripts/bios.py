import fitz, json, re, os

HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(HERE, '..', 'public')
from extract import page_lines, D

os.makedirs(os.path.join(PUBLIC, 'santos'), exist_ok=True)
NAMES = re.compile(r'^\s*(SADGURU\s+[A-Z][A-Z\s]+SWAMI)\s*$')

lines = []
for p in range(9, 17):
    for ln in page_lines(p):
        t = ln['text'].strip()
        if not t: continue
        if re.fullmatch(r'[ivxlcdm]+', t.lower()): continue
        if t == 'Santos Biographies': continue
        lines.append(ln)

bios, cur = [], None
for ln in lines:
    t = ln['text'].strip()
    m = NAMES.match(t)
    if m:
        cur = dict(name=m.group(1).title().replace('Sadguru', 'Sadguru'), alias=None, lines=[])
        bios.append(cur); continue
    if cur is None: continue
    if cur['alias'] is None and not cur['lines'] and t.startswith('('):
        cur['alias'] = t.strip('()').replace('“', '').replace('”', '"'); continue
    cur['lines'].append(ln)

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

# portraits: union of image blocks per page
PORTRAIT_PAGE = {0: 9, 1: 10, 2: 12, 3: 13, 4: 14}
for i, b in enumerate(bios):
    b['paragraphs'] = paras(b['lines']); del b['lines']
    b['portrait'] = None
    p = PORTRAIT_PAGE.get(i)
    if p is None: continue
    boxes = [bl['bbox'] for bl in D[p].get_text('dict')['blocks'] if bl['type'] == 1]
    if not boxes: continue
    r = fitz.Rect(min(x[0] for x in boxes), min(x[1] for x in boxes),
                  max(x[2] for x in boxes), max(x[3] for x in boxes))
    pix = D[p].get_pixmap(matrix=fitz.Matrix(4, 4), clip=r)
    f = 'santos/s%d.png' % (i + 1)
    pix.save(os.path.join(PUBLIC, f))
    b['portrait'] = '/' + f

json.dump(bios, open(os.path.join(HERE, 'santos.raw.json'), 'w'), indent=1)
for b in bios:
    print(b['name'], '|', b['alias'], '|', len(b['paragraphs']), 'paras |', b['portrait'])
