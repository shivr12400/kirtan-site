import { useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { searchIndex, kirtans, santos } from '../lib/kirtans';
import { AUTHORS, toneOf } from '../lib/tone';
import { searchKirtans, highlight } from '../lib/search';
import { SearchIcon, CloseIcon, MusicIcon } from '../components/icons';

export async function getStaticProps() {
  const list = searchIndex();
  return {
    props: {
      list,
      stats: {
        kirtans: kirtans.length,
        santos: santos.length,
        raags: new Set(kirtans.flatMap((k) => k.raags)).size,
        authors: AUTHORS.filter((a) => kirtans.some((k) => k.author === a)),
      },
    },
  };
}

export default function Home({ list, stats }) {
  const [query, setQuery] = useState('');
  const [author, setAuthor] = useState(null);
  const inputRef = useRef(null);

  const results = useMemo(() => searchKirtans(list, query, author), [list, query, author]);
  const searching = query.trim().length > 0 || author !== null;

  const counts = useMemo(() => {
    const base = searchKirtans(list, query, null);
    const map = {};
    for (const k of base) map[k.author] = (map[k.author] || 0) + 1;
    return map;
  }, [list, query]);

  return (
    <>
      <Head>
        <title>Kirtan Leelaarth Amrutdhaara</title>
        <meta
          name="description"
          content="Search the kirtans of the Nand Santos — lyrics in English and Gujarati, the Leela behind each composition and the Arth of its verses."
        />
      </Head>

      <div className="yd-main yd-page">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="yd-hero">
          <div className="yd-hero__copy">
            <span className="yd-hero__eyebrow">
              <span className="yd-dot yd-dot--mint" />
              {stats.kirtans} kirtans · {stats.santos} Nand Santos
            </span>
            <h1 className="yd-hero__title">
              Sing them knowing<br />what you sing.
            </h1>
            <p className="yd-hero__sub">
              Every kirtan here carries the story of how and why it was composed —
              the <strong>Leela</strong> — and the meaning drawn out of its lyrics —
              the <strong>Arth</strong>. Search by title, composer, raag or a line
              you half-remember.
            </p>
            <div className="yd-hero__actions">
              <button
                type="button"
                className="yd-btn yd-btn--primary"
                onClick={() => inputRef.current?.focus()}
              >
                <SearchIcon width={17} height={17} />
                Search kirtans
              </button>
              <Link href="/santos" className="yd-btn yd-btn--ghost">
                Meet the Santos
              </Link>
            </div>
          </div>

          <div className="yd-snap">
            <div>
              <p className="yd-snap__eyebrow">From the foreword</p>
              <p className="yd-snap__name">Kirtan Bhakti</p>
            </div>
            <p className="yd-snap__quote">
              “Anyone who sings 100 kirtans composed by Brahmanand Swami with love
              and affection will receive darshan of His divine form.”
              <br />
              <span style={{ opacity: 0.7, fontStyle: 'normal' }}>— Lord Shree Swaminarayan</span>
            </p>
            <div className="yd-snap__stats">
              <div>
                <div className="yd-snap__val">{stats.kirtans}</div>
                <div className="yd-snap__lbl">Kirtans</div>
              </div>
              <div>
                <div className="yd-snap__val">{stats.santos}</div>
                <div className="yd-snap__lbl">Santos</div>
              </div>
              <div>
                <div className="yd-snap__val">{stats.raags}</div>
                <div className="yd-snap__lbl">Raags</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Search ───────────────────────────────────────────── */}
        <section id="search" className="yd-home__search">
          <div className="yd-search">
            <span className="yd-search__icon"><SearchIcon width={19} height={19} /></span>
            <input
              ref={inputRef}
              className="yd-search__input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search kirtans or lyrics…"
              aria-label="Search kirtans"
            />
            {query && (
              <button
                type="button"
                className="yd-search__clear"
                aria-label="Clear search"
                onClick={() => { setQuery(''); inputRef.current?.focus(); }}
              >
                <CloseIcon width={15} height={15} />
              </button>
            )}
          </div>

          <div className="yd-filters">
            <button
              type="button"
              className={`yd-chip ${author === null ? 'is-active' : ''}`}
              onClick={() => setAuthor(null)}
            >
              All composers
              <span className="yd-chip__count">{searchKirtans(list, query, null).length}</span>
            </button>
            {stats.authors.map((a) => (
              <button
                key={a}
                type="button"
                className={`yd-chip ${author === a ? 'is-active' : ''}`}
                onClick={() => setAuthor(author === a ? null : a)}
                disabled={!counts[a]}
                style={!counts[a] ? { opacity: 0.4, cursor: 'default' } : undefined}
              >
                {a.replace(' Swami', '')}
                <span className="yd-chip__count">{counts[a] || 0}</span>
              </button>
            ))}
          </div>
        </section>

        {/* ── Results ──────────────────────────────────────────── */}
        <section className="yd-home__results">
          <div className="yd-sec">
            <div className="yd-sec__left">
              <span className="yd-sec__icon"><MusicIcon width={19} height={19} /></span>
              <div>
                <div className="yd-sec__title">
                  {searching ? 'Search results' : 'All kirtans'}
                </div>
                <p className="yd-sec__sub">
                  {results.length} of {stats.kirtans}
                  {author ? ` · ${author}` : ''}
                  {query.trim() ? ` · “${query.trim()}”` : ''}
                </p>
              </div>
            </div>
          </div>

          {results.length === 0 ? (
            <div className="yd-card yd-empty">
              <div className="yd-empty__title">No kirtan matches that.</div>
              <p style={{ margin: '0 0 1.25rem' }}>
                Try a shorter phrase — spellings of transliterated Gujarati vary
                across the book (vaahlo / vahlo, aavo / avo).
              </p>
              <button type="button" className="yd-btn yd-btn--ghost yd-btn--sm" onClick={() => { setQuery(''); setAuthor(null); }}>
                Reset search
              </button>
            </div>
          ) : (
            <div className="yd-klist">
              {results.map((k) => (
                <Link key={k.slug} href={`/kirtan/${k.slug}`} className="yd-kcard">
                  <span className={`yd-kcard__num yd-badge--${toneOf(k.author)}`}>{k.n}</span>
                  <div className="yd-kcard__body">
                    <div className="yd-kcard__title">{highlight(k.title, query)}</div>
                    <div className="yd-kcard__meta">
                      {k.author && (
                        <span className={`yd-badge yd-badge--${toneOf(k.author)}`}>
                          {k.author.replace(' Swami', '')}
                        </span>
                      )}
                      {k.form && <span>{k.form}</span>}
                      {k.raags.length > 0 && <span>Raag {k.raags.join(', ')}</span>}
                    </div>
                    <p className="yd-kcard__line">{k.opening}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
