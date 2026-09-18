"""Extract the Nar Narayan Dev stotra from NNDev.docx.

This one comes from a Word document rather than the book PDF, and it differs
from the 55 in three ways that the data shape already tolerates: no Gujarati
script, no Leela, and no named composer (author is None). Imported by final.py
so `data/kirtans.json` stays fully regenerable from source documents.
"""
import os, re, shutil, zipfile
from xml.etree import ElementTree as ET

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
A = '{http://schemas.openxmlformats.org/drawingml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'

HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(HERE, '..', 'public')

DOCX = os.environ.get('NNDEV_DOCX', os.path.expanduser('~/Downloads/NNDev.docx'))

TITLE = 'Nar Narayan Dev Pahimam'
# The murti image. The document's three other pictures are 262x193 web-sized
# scene art that would visibly degrade at any useful display width, so they
# are left out rather than upscaled.
MURTI_REL = 'media/image1.png'
MURTI_OUT = 'nndev/murti.png'


def _para_text(p):
    """Paragraph text with <w:br/> preserved as newlines."""
    buf = []
    for node in p.iter():
        if node.tag == W + 't':
            buf.append(node.text or '')
        elif node.tag in (W + 'br', W + 'cr'):
            buf.append('\n')
    return ''.join(buf)


def build():
    z = zipfile.ZipFile(DOCX)
    root = ET.fromstring(z.read('word/document.xml'))
    paras = [_para_text(p) for p in root.iter(W + 'p')]

    # Verses are the paragraphs carrying the refrain; meanings are the block of
    # "N. …" lines. Matching on content rather than paragraph index keeps this
    # working if the document is re-saved with different spacing.
    verses = [re.sub(r'\s+', ' ', t).strip() for t in paras
              if 'pahimam' in t.lower() and not re.match(r'\s*\d+\.', t)]
    meanings = []
    for t in paras:
        for line in t.split('\n'):
            m = re.match(r'\s*(\d+)\.\s*(.+?)\s*$', line)
            if m:
                meanings.append((int(m.group(1)), m.group(2)))
    meanings.sort()

    assert len(verses) == 8, f'expected 8 verses, got {len(verses)}'
    assert len(meanings) == 8, f'expected 8 meanings, got {len(meanings)}'

    # Each verse is a couplet split by a danda; render it as two lines so it
    # matches the stanza layout used by the rest of the collection.
    english = []
    for i, v in enumerate(verses, 1):
        halves = [h.strip() for h in v.split('|') if h.strip()]
        lines = halves if len(halves) == 2 else [v]
        english.append(lines[:-1] + [f'{lines[-1]} ({i})'])

    # House style puts the verse number at the END of its Arth paragraph.
    arth = [f'{text.rstrip(".")}. ({n})' for n, text in meanings]

    os.makedirs(os.path.join(PUBLIC, os.path.dirname(MURTI_OUT)), exist_ok=True)
    with z.open('word/' + MURTI_REL) as src, \
         open(os.path.join(PUBLIC, MURTI_OUT), 'wb') as dst:
        shutil.copyfileobj(src, dst)

    return dict(
        title=TITLE,
        altTitle='Narnarayanadeva pahimam',
        author=None,
        form='Sanskrit stotra',
        image=dict(src='/' + MURTI_OUT, w=197, h=256,
                   alt='Shree Nar Narayan Dev'),
        bookPage=None,
        raags=[],
        parts=[dict(label=None, raag=None, english=english,
                    gujarati=[], leela=[], arth=arth)],
    )


if __name__ == '__main__':
    k = build()
    print(k['title'], '|', len(k['parts'][0]['english']), 'verses |',
          len(k['parts'][0]['arth']), 'meanings')
    for st in k['parts'][0]['english'][:2]:
        print('  ', st)
    print('  ', k['parts'][0]['arth'][0])
