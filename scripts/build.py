import fitz, json, re, os

HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(HERE, '..', 'public')
from extract import page_lines, D

OUT_IMG = os.path.join(PUBLIC, 'guj')
os.makedirs(OUT_IMG, exist_ok=True)

HEADER = re.compile(r'Kirtan\s+Leela+rt?h?\s+A?h?mrutdhaara', re.I)
TITLE  = re.compile(r'^\s*~\s*(.+?)\s*~\s*$')
RE_LEELA  = re.compile(r'^\s*Leela\b\s*[:：]?\s*$', re.I)
RE_ARTH   = re.compile(r'^\s*A+rth\b\s*[:：]?\s*$', re.I)
RE_KIRTAN = re.compile(r'^\s*(?:Kirtan|Aarti|Aarati|Thaal|Dhun)\b[^.]{0,55}[:\)]\s*$', re.I)

def is_noise(t):
    s = t.strip()
    if not s: return True
    if HEADER.search(s): return True
    if re.fullmatch(r'[ivxlcdm]+', s.lower()): return True
    if re.fullmatch(r'\d{1,3}', s): return True
    return False

# ---------- index ----------
idx = []
for pno in (17, 18):
    for ln in page_lines(pno):
        m = re.match(r'^\s*(\d{1,2})\s+(.+?)\s+((?:Muktanand|Brahmanand|Devanand|Nishkulanand|Premanand|Bhumanand|Manjukeshanand|Dayanand)\s+Swami)\s+(\d{1,3})\s*$', ln['text'])
        if m: idx.append(dict(n=int(m.group(1)), title=m.group(2).strip(), author=m.group(3), page=int(m.group(4))))
assert len(idx) == 55, len(idx)

# ---------- body ----------
body = []
for pno in range(19, D.page_count):
    for ln in page_lines(pno):
        if not ln['guj'] and is_noise(ln['text']): continue
        body.append(ln)

kirtans = []
cur = None
for ln in body:
    if not ln['guj']:
        m = TITLE.match(ln['text'])
        if m:
            cur = dict(title=m.group(1).strip(), lines=[]); kirtans.append(cur); continue
    if cur is None: continue
    cur['lines'].append(ln)
assert len(kirtans) == 55, len(kirtans)

def render_run(run, tag):
    """run: list of guj lines on one page -> png path"""
    pno = run[0]['pno']
    x0 = min(l['bbox'][0] for l in run); x1 = max(l['bbox'][2] for l in run)
    y0 = min(l['bbox'][1] for l in run); y1 = max(l['bbox'][3] for l in run)
    page = D[pno]
    # The top edge hugs the first glyph box: padding upward pulls in the
    # descenders of the English line above, which reads as a smudge.
    r = fitz.Rect(max(0, x0-10), max(0, y0+1), min(page.rect.x1, x1+10), min(page.rect.y1, y1+4))
    pix = page.get_pixmap(matrix=fitz.Matrix(3, 3), clip=r, colorspace=fitz.csGRAY)
    path = os.path.join(OUT_IMG, tag + '.png')
    pix.save(path)
    return dict(src='/guj/' + tag + '.png', w=pix.width, h=pix.height)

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

data = []
for i, k in enumerate(kirtans):
    blocks = []   # ordered
    mode = None
    acc = []
    gujrun = []
    gujimgs = []
    imgn = [0]

    def flush_text():
        global acc, mode
        if mode and acc: blocks.append(dict(type=mode, lines=list(acc)))
        acc = []

    def flush_guj():
        global gujrun, gujimgs
        if gujrun:
            gujimgs.append(render_run(gujrun, 'k%02d_%d' % (i+1, imgn[0])))
            imgn[0] += 1
            gujrun = []

    def flush_gujblock():
        global gujimgs
        flush_guj()
        if gujimgs: blocks.append(dict(type='guj', images=list(gujimgs))); gujimgs = []

    for ln in k['lines']:
        if ln['guj']:
            flush_text(); mode = None
            if gujrun and gujrun[-1]['pno'] != ln['pno']:
                flush_guj()
            gujrun.append(ln)
            continue
        t = ln['text'].strip()
        if gujrun or gujimgs:
            flush_gujblock()
        if RE_LEELA.match(t):   flush_text(); mode = 'leela';   continue
        if RE_ARTH.match(t):    flush_text(); mode = 'arth';    continue
        if RE_KIRTAN.match(t):
            flush_text(); mode = 'english'
            m = re.search(r'Raag\s*[:\-]?\s*([A-Za-z \-]+?)\s*\)?\s*:?\s*$', t)
            blocks.append(dict(type='raag', raag=(m.group(1).strip() if m else None), label=t))
            continue
        if mode is None: mode = 'leela'
        acc.append(ln)
    flush_text(); flush_gujblock()
    data.append(dict(n=i+1, title=k['title'], blocks=blocks))

# merge index metadata
for d, x in zip(data, idx):
    d['indexTitle'] = x['title']; d['author'] = x['author']; d['bookPage'] = x['page']

json.dump(data, open(os.path.join(HERE, 'kirtans.raw.json'), 'w'), indent=1)
print('ok', len(data))
import collections
c = collections.Counter()
for d in data:
    c[tuple(b['type'] for b in d['blocks'])] += 1
for t, n in c.most_common(20): print(n, t)
