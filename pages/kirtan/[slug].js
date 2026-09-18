import Head from 'next/head';
import Link from 'next/link';
import { kirtans, getKirtan, neighbours } from '../../lib/kirtans';
import { toneOf } from '../../lib/tone';
import {
  ArrowLeft, ArrowRight, MusicIcon, ScriptIcon, StoryIcon, LightIcon,
} from '../../components/icons';

export async function getStaticPaths() {
  return { paths: kirtans.map((k) => ({ params: { slug: k.slug } })), fallback: false };
}

export async function getStaticProps({ params }) {
  const kirtan = getKirtan(params.slug);
  return { props: { kirtan, ...neighbours(params.slug) } };
}

function Block({ icon, tone, title, sub, children }) {
  return (
    <section className="yd-card yd-block">
      <div className="yd-block__head">
        <span className={`yd-block__icon yd-block__icon--${tone}`}>{icon}</span>
        <div>
          <div className="yd-block__title">{title}</div>
          {sub && <p className="yd-block__sub">{sub}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

/** A stanza closes on its trailing "(n)" — that number becomes the marker. */
function Stanza({ lines }) {
  const last = lines[lines.length - 1];
  const m = last.match(/\(\s*(\d+(?:\s*[-–]\s*\d+)?)\s*\)\s*$/);
  const num = m ? m[1].replace(/\s+/g, '') : null;
  const clean = lines.map((l, i) =>
    i === lines.length - 1 && m ? l.slice(0, m.index).trim() : l
  );

  return (
    <div className="yd-stanza">
      {num && <span className="yd-stanza__n">{num}</span>}
      <div className="yd-stanza__lines">
        {clean.map((line, i) => (
          <div key={i} className={`yd-stanza__line ${i > 0 ? 'yd-stanza__line--cont' : ''}`}>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}

function Prose({ paragraphs }) {
  return (
    <div className="yd-prose">
      {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
    </div>
  );
}

export default function KirtanPage({ kirtan, prev, next }) {
  const multi = kirtan.parts.length > 1;

  return (
    <>
      <Head>
        <title>{`${kirtan.title} — Kirtan Leelaarth Amrutdhaara`}</title>
        <meta
          name="description"
          content={`${kirtan.title} by ${kirtan.author}. Lyrics in English and Gujarati, with the Leela behind the kirtan and the Arth of its verses.`}
        />
      </Head>

      <div className="yd-main">
        <div className="yd-page--narrow yd-detail">
          <Link href="/" className="yd-backlink">
            <ArrowLeft width={16} height={16} /> All kirtans
          </Link>

          <header className="yd-detail__head">
            <div className="yd-detail__meta">
              <span className={`yd-badge yd-badge--${toneOf(kirtan.author)}`}>
                Kirtan {kirtan.n}
              </span>
              {kirtan.author && (
                <span className="yd-badge yd-badge--neutral">{kirtan.author}</span>
              )}
              {kirtan.form && (
                <span className="yd-badge yd-badge--neutral">{kirtan.form}</span>
              )}
              {kirtan.raags.map((r) => (
                <span key={r} className="yd-badge yd-badge--neutral">Raag {r}</span>
              ))}
            </div>
            <h1 className="yd-detail__title">{kirtan.title}</h1>
            {kirtan.image && (
              <figure className="yd-detail__figure">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={kirtan.image.src}
                  width={kirtan.image.w}
                  height={kirtan.image.h}
                  alt={kirtan.image.alt}
                />
              </figure>
            )}
          </header>

          {kirtan.parts.map((part, pi) => (
            <div key={pi} className="yd-detail" style={{ gap: '1.75rem' }}>
              {multi && (
                <div className="yd-partlabel">{part.label || `Verse ${pi + 1}`}</div>
              )}

              {/* 1 — Kirtan in English */}
              {part.english.length > 0 && (
                <Block
                  icon={<MusicIcon width={17} height={17} />}
                  tone="coral"
                  title={kirtan.form || 'Kirtan'}
                  sub={part.raag ? `Raag ${part.raag} · transliterated` : 'Transliterated'}
                >
                  <div className="yd-verse">
                    {part.english.map((lines, i) => <Stanza key={i} lines={lines} />)}
                  </div>
                </Block>
              )}

              {/* 2 — Kirtan in Gujarati */}
              {part.gujarati.length > 0 && (
                <Block
                  icon={<ScriptIcon width={17} height={17} />}
                  tone="mint"
                  title="કીર્તન"
                  sub="The same kirtan in Gujarati"
                >
                  <div className="yd-guj">
                    {part.gujarati.map((img) => (
                      <div key={img.src} className="yd-guj__scroll">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.src}
                          width={img.w}
                          height={img.h}
                          alt={`${kirtan.title} — Gujarati lyrics`}
                          className="yd-guj__img"
                          loading="lazy"
                        />
                      </div>
                    ))}
                    <p className="yd-guj__hint">Scroll sideways to read the full line.</p>
                  </div>
                </Block>
              )}

              {/* 3 — Leela */}
              {part.leela.length > 0 && (
                <Block
                  icon={<StoryIcon width={17} height={17} />}
                  tone="lilac"
                  title="Leela"
                  sub="How and why this kirtan came to be sung"
                >
                  <Prose paragraphs={part.leela} />
                </Block>
              )}

              {/* 4 — Arth */}
              {part.arth.length > 0 && (
                <Block
                  icon={<LightIcon width={17} height={17} />}
                  tone="sun"
                  title="Arth"
                  sub="The meaning carried by the lyrics"
                >
                  <Prose paragraphs={part.arth} />
                </Block>
              )}
            </div>
          ))}

          <nav className="yd-pager" aria-label="Kirtan navigation">
            {prev ? (
              <Link href={`/kirtan/${prev.slug}`} className="yd-pager__btn">
                <span className="yd-pager__lbl">Previous</span>
                <span className="yd-pager__name">{prev.title}</span>
              </Link>
            ) : <span />}
            {next ? (
              <Link href={`/kirtan/${next.slug}`} className="yd-pager__btn" style={{ textAlign: 'right' }}>
                <span className="yd-pager__lbl">Next</span>
                <span className="yd-pager__name">{next.title}</span>
              </Link>
            ) : <span />}
          </nav>
        </div>
      </div>
    </>
  );
}
