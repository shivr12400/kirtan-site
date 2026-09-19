# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Commands

```bash
npm run dev      # dev server on :3000
npm run build    # production build
npm start        # serve the build
npm run lint     # eslint over pages, components, lib
```

There are no tests.

## Architecture

**Next.js Pages Router**, no UI framework. All content is static: every page
uses `getStaticProps`, and `/kirtan/[slug]` prerenders all 55 kirtans via
`getStaticPaths`. Nothing is fetched at runtime.

### Content pipeline (`scripts/`)

`data/*.json` and the images under `public/` are **generated** from the source
documents, not hand-edited. `scripts/extract.py` is the shared PDF reader;
`build.py`, `bios.py` and `foreword.py` produce raw output and `final.py`
normalises it into `data/`. See README for the run order and the reasoning
behind the (y, x) span re-sort and the image-based Gujarati lyrics.

`docx_kirtan.py` is the second source: the Nar Narayan Dev stotra from a Word
document, appended by `final.py` as kirtan 56. Add further non-PDF kirtans the
same way — a module that returns the kirtan dict, appended in `final.py` —
rather than editing `data/kirtans.json`, which is overwritten on every run.

If a kirtan's text looks wrong, fix the extraction script and re-run — editing
`data/kirtans.json` by hand will be overwritten.

### Bundle discipline (`lib/`)

The split between `lib/` modules is deliberate and easy to undo by accident:

- `lib/kirtans.js` imports the full book JSON. **Only call it from
  `getStaticProps` / `getStaticPaths`.** Importing it into component code pulls
  the entire book into the client bundle (that mistake cost 130 kB).
- `lib/tone.js` (composer → accent colour) and `lib/search.js` (ranked search,
  highlight) hold no data, so components may import them freely.
- The search page receives a trimmed index from `searchIndex()`, not the full
  kirtan records.

### Kirtan shape

A kirtan has `parts[]`; most have one, but multi-verse kirtans (`Aaj maare orde
re`, `Daatyo rahe ne chor dev na`) have several, each with its own Leela and
Arth.

**Not every field is populated.** `author` is `null` for the unattributed
Sanskrit stotra, and any of `gujarati`, `leela`, `arth` and `raags` may be
empty. Guard on them: `k.author.replace(...)` and `k.author.toLowerCase()` both
threw here before. `form` (e.g. "Sanskrit stotra") is the fallback label shown
where a composer badge would go, and `bookPage` is `null` for anything not from
the 2008 volume — the About page counts off that. The detail page renders each part as **English → Gujarati → Leela →
Arth**, which deliberately inverts the book's own order (the book leads with
the Leela) so singers reach the lyrics first.

English verse lines are pre-grouped into stanzas by their trailing `(n)`
marker; `Stanza` in `pages/kirtan/[slug].js` strips that marker and shows it as
the stanza number.

### Styling

`styles/global.css` is the whole design system, carried over from
`nndym-youth-dashboard` — oklch tokens, `yd-` class names, Space Grotesk +
DM Sans (loaded in `_document.js`, not `_app.js`).

Cascade traps already hit here: `.yd-nav__menubtn` and
`.yd-nav__links--desktop` need the extra `.yd-nav` qualifier to beat
`.yd-iconbtn` / `.yd-nav__links`, which they only tie with on specificity; the
phone sizing for `.yd-santo__portrait` sits at the very END of the file for the
same reason (equal specificity, so only source order wins); and responsive
rules belong in this file rather than styled-jsx, whose injection order
relative to the global sheet isn't guaranteed.

### Mobile

Verified at 320 / 360 / 430px: no page scrolls horizontally and no tap target
is under 44px. Things to preserve when editing:

- **The drawer must stay a sibling of `<header class="yd-nav">`, never a
  child.** `.yd-nav` sets `backdrop-filter`, which makes it the containing
  block for `position: fixed` descendants — nested, the drawer and scrim
  resolved `top/bottom` against the 68px nav and opened as a stub.
- Touch sizing lives in one `@media (pointer: coarse), (max-width: 720px)`
  block. The width clause is deliberate: it keeps the rules checkable in a
  desktop browser, where `pointer: coarse` never matches.
- Every `:hover` rule is inside the `@media (hover: hover) and (pointer: fine)`
  block at the foot of the file, because hover sticks after a tap. Add new
  hover styles there, and pair them with an `:active` rule for touch.
- Below 860px `.yd-hero` becomes `display: contents` so its two halves join the
  search and results sections in one `order` chain — copy, search, results,
  dark panel. Stacked in DOM order the search field sat past 750px, off the
  first screen, on a page whose whole point is search.
- Gujarati lyrics are images of type. Below 620px they hold 540px and scroll
  horizontally inside `.yd-guj__scroll` rather than scaling down to
  illegibility; the viewport meta deliberately omits `maximum-scale` so pinch
  zoom still works.

A note on measuring: a page loaded into a background iframe lays out only near
its scroll position, so `getBoundingClientRect` returns zeros for anything off
screen. Scroll an element into view before trusting its box, or the numbers
will look like bugs that aren't there.
