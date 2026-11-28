# Kirtan Leelaarth Amrutdhaara

A searchable web edition of *Kirtan Leelaarth Amrutdhaara* (2008), presented by
NNDYM (Nar Narayan Dev Yuvak Mandal) — 55 kirtans of the Nand Santos, each
with the story behind its composition and the meaning of its verses, plus one
Sanskrit stotra added from outside the book.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (all 55 kirtan pages are prerendered)
npm start
npm run lint
```

## Pages

| Route | What it is |
| --- | --- |
| `/` | Hero + search. Type to filter all 56 kirtans by title, composer, raag or a line of the transliterated lyrics; chips filter by composer. |
| `/kirtan/[slug]` | One kirtan, in the book's reading order reversed for singers: **Kirtan (English)** → **કીર્તન (Gujarati)** → **Leela** → **Arth**. Sections a source doesn't have are simply omitted. |
| `/santos` | Biographies of the six Nand Santos, with portraits and links to each one's kirtans. |
| `/about` | Foreword (`content/about.js`) and publication details. |

## Where the content comes from

Everything is extracted from the source PDF by the scripts in `scripts/`
(PyMuPDF). Run them in order from inside `scripts/`:

```bash
python3 -m pip install --user pymupdf
export KIRTAN_PDF="$HOME/Downloads/kirtan leelaarth amrutdhaara.pdf"   # optional
python3 build.py      # kirtan bodies → scripts/kirtans.raw.json + public/guj/*.png
python3 bios.py       # biographies   → scripts/santos.raw.json  + public/santos/*.png
python3 foreword.py   # foreword      → data/foreword.json
python3 final.py      # normalises the raw files → data/kirtans.json, data/santos.json
```

`final.py` also pulls in `docx_kirtan.py`, which reads the Nar Narayan Dev
stotra out of `~/Downloads/NNDev.docx` (override with `NNDEV_DOCX`) and appends
it as kirtan 56. That one has no Gujarati script, no Leela and no named
composer, so those fields come through empty and the UI drops the sections
rather than showing blanks.

Two things are worth knowing about the extraction:

- **Reading order.** The PDF's text runs out of order wherever a line is split
  across spans or wraps around a portrait, so `extract.py` re-sorts every span
  by (y, x) rather than trusting the PDF's own sequence.
- **The Gujarati lyrics are images.** They are typeset in `Gujarati2001`, a
  legacy 8-bit font with no usable Unicode mapping — converting it would mean
  guessing at a glyph table and reordering matras, with no way to verify the
  result. Instead each Gujarati block is cropped from the page and rendered at
  3× into `public/guj/`, which is exact. The trade-off is that those lyrics are
  not selectable or searchable; the transliterated English is, and it is what
  the search indexes.

`data/kirtans.json` is the shipped shape: each kirtan has one or more `parts`
(long kirtans such as *Aaj maare orde re* have four), and each part carries its
`english` stanzas, `gujarati` image refs, `leela` and `arth` paragraphs.

## Phones

Checked at 320 / 360 / 430px on every page: nothing scrolls sideways and every
tap target clears 44px. Hover effects are gated behind `(hover: hover)` so they
don't stick after a tap, the nav collapses to a full-height drawer under 720px,
and on narrow screens the home page reorders itself so the search field is
reachable without scrolling past the hero. Gujarati lyrics keep a legible size
and scroll horizontally instead of shrinking; pinch zoom is left enabled.

## Styling

The design system is carried over from `nndym-youth-dashboard`: the same
oklch token set, `Space Grotesk` / `DM Sans` pairing, `yd-` class conventions,
cards, pills and the dark "snap" panel. There is no MUI dependency here — the
tokens in `styles/global.css` are what actually carry the look.
