import fitz, os

# Override with KIRTAN_PDF when the book lives somewhere else.
PDF = os.environ.get('KIRTAN_PDF',
                     os.path.expanduser('~/Downloads/kirtan leelaarth amrutdhaara.pdf'))
D = fitz.open(PDF)

def page_lines(pno):
    p = D[pno]
    spans = []
    for b in p.get_text('dict')['blocks']:
        if b['type'] == 1: continue
        for l in b['lines']:
            for s in l['spans']:
                spans.append(s)
    buckets = {}
    for s in spans:
        y = round(s['bbox'][1]); key = None
        for k in buckets:
            if abs(k - y) <= 2: key = k; break
        if key is None: key = y; buckets[key] = []
        buckets[key].append(s)
    out = []
    prev_y = None
    for y in sorted(buckets):
        ss = sorted(buckets[y], key=lambda s: s['bbox'][0])
        txt = ''.join(s['text'] for s in ss)
        if not txt.strip(): continue
        real = [s for s in ss if s['text'].strip()]
        guj = any('Gujarati' in s['font'] for s in real)
        x0 = min(s['bbox'][0] for s in real); x1 = max(s['bbox'][2] for s in real)
        y0 = min(s['bbox'][1] for s in real); y1 = max(s['bbox'][3] for s in real)
        out.append(dict(y=y, text=txt, guj=guj, bbox=(x0, y0, x1, y1),
                        indent=bool(txt[:1].strip() == '' and x0 > 62),
                        gap=(y - prev_y if prev_y is not None else 0), pno=pno))
        prev_y = y
    return out
