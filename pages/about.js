import Head from 'next/head';
import Link from 'next/link';
import foreword from '../data/foreword.json';
import { kirtans, santos } from '../lib/kirtans';
import { ScriptIcon } from '../components/icons';

const SIGNOFF = 'Editorial Team';

export async function getStaticProps() {
  const fromBook = kirtans.filter((k) => k.bookPage !== null).length;
  return {
    props: {
      counts: {
        fromBook,
        extra: kirtans.length - fromBook,
        santos: santos.length,
      },
    },
  };
}

export default function AboutPage({ counts }) {
  // The closing line is the editorial sign-off, not body copy — it gets its
  // own treatment at the end rather than another paragraph.
  const body = foreword.slice(0, -1);
  const signoff = foreword[foreword.length - 1].text;

  return (
    <>
      <Head>
        <title>About the Book — Kirtan Leelaarth Amrutdhaara</title>
        <meta
          name="description"
          content="The foreword to Kirtan Leelaarth Amrutdhaara, published by Shree Kutch Satsang Swaminarayan Temple, Kenton Harrow, in 2008."
        />
      </Head>

      <div className="yd-main">
        <div className="yd-page--narrow yd-detail">
          <div className="yd-sec">
            <div className="yd-sec__left">
              <span className="yd-sec__icon"><ScriptIcon width={19} height={19} /></span>
              <div>
                <div className="yd-sec__title">About the book</div>
                <p className="yd-sec__sub">Foreword · Shree Kutch Satsang Swaminarayan Temple, Kenton Harrow</p>
              </div>
            </div>
          </div>

          <section className="yd-card">
            <div className="yd-prose">
              {body.map((p, i) =>
                p.bullet ? (
                  <p key={i} style={{ paddingLeft: '1.5rem', position: 'relative', marginBottom: '0.75rem' }}>
                    <span style={{ position: 'absolute', left: 0, color: 'var(--accent-deep)' }}>▸</span>
                    {p.text}
                  </p>
                ) : (
                  <p key={i}>{p.text}</p>
                )
              )}
            </div>
            <p style={{
              marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--line)',
              fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600, color: 'var(--ink-2)', fontSize: '0.95rem',
            }}>
              {signoff.replace(SIGNOFF, `${SIGNOFF} — `)}
            </p>
          </section>

          <section className="yd-card">
            <div className="yd-block__head">
              <div>
                <div className="yd-block__title">Publication details</div>
              </div>
            </div>
            <div className="yd-prose">
              <p>
                <strong>Published</strong> 4th May 2008 (Chaitra Vad 14, Samvat 2064) by
                Shree Kutch Satsang Swaminarayan Temple, Kenton&nbsp;Harrow — affiliated to
                Shree Swaminarayan Mandir Bhuj (Kutch).
              </p>
              <p>
                <strong>Inspirers</strong> Param Pujya Dharma Dhurandhar 1008 Acharya Shree
                Koshalendraprasadji Maharaj (Ahmedabad Diocese); Aksharnivasi Param Pujya
                Mahant Sadguru Purani Swami Hariswaroopdasji; Param Pujya Mahant Sadguru
                Purani Swami Dharmanandandasji.
              </p>
              <p>
                <strong>This site</strong> presents all {counts.fromBook} kirtans and{' '}
                {counts.santos} Santos biographies from that book, with Gujarati lyrics
                shown as they appear on the printed page.
              </p>
              <p>
                <strong>Also included</strong> — {counts.extra === 1 ? 'one kirtan' : `${counts.extra} kirtans`}{' '}
                added from outside the 2008 volume, carrying no Leela and no named
                composer. {counts.extra === 1 ? 'It is' : 'They are'} listed alongside the rest
                and searchable in the same way.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
              <Link href="/" className="yd-btn yd-btn--primary yd-btn--sm">Browse the kirtans</Link>
              <Link href="/santos" className="yd-btn yd-btn--ghost yd-btn--sm">Santos biography</Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
