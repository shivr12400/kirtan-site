import Head from 'next/head';
import Link from 'next/link';
import { greeting, paragraphs, inspirers } from '../content/about';
import { kirtans, santos } from '../lib/kirtans';
import { ScriptIcon } from '../components/icons';

export async function getStaticProps() {
  return {
    props: {
      counts: {
        kirtans: kirtans.length,
        santos: santos.length,
      },
    },
  };
}

export default function AboutPage({ counts }) {
  return (
    <>
      <Head>
        <title>About — Kirtan Leelaarth Amrutdhaara</title>
        <meta
          name="description"
          content="About Kirtan Leelaarth Amrutdhaara, presented by NNDYM (Nar Narayan Dev Yuvak Mandal)."
        />
      </Head>

      <div className="yd-main">
        <div className="yd-page--narrow yd-detail">
          <div className="yd-sec">
            <div className="yd-sec__left">
              <span className="yd-sec__icon"><ScriptIcon width={19} height={19} /></span>
              <div>
                <h1 className="yd-sec__title">About</h1>
                <p className="yd-sec__sub">Foreword · NNDYM (Nar Narayan Dev Yuvak Mandal)</p>
              </div>
            </div>
          </div>

          <section className="yd-card">
            <div className="yd-prose">
              <p>{greeting}</p>
              {paragraphs.map((text, i) => <p key={i}>{text}</p>)}
            </div>
            <div style={{
              marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--line)',
              color: 'var(--ink-2)', fontSize: '0.95rem',
            }}>
              <p style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600, margin: '0 0 0.4rem' }}>
                Wish the blessings of:
              </p>
              {inspirers.map((name) => <p key={name} style={{ margin: '0 0 0.25rem' }}>{name}</p>)}
            </div>
          </section>

          <section className="yd-card">
            <div className="yd-block__head">
              <div>
                <div className="yd-block__title">About this site</div>
              </div>
            </div>
            <div className="yd-prose">
              <p>
                <strong>This site</strong> presents {counts.kirtans} kirtans and{' '}
                {counts.santos} Santos biographies, each kirtan with its Gujarati lyrics,
                the story behind it and its meaning. Presented by NNDYM (Nar Narayan Dev
                Yuvak Mandal).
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
