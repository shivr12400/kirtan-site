import Head from 'next/head';
import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <Head>
        <title>Page not found — Kirtan Leelaarth Amrutdhaara</title>
      </Head>
      <div className="yd-main">
        <div className="yd-page--narrow">
          <div className="yd-card yd-empty">
            <h1 className="yd-empty__title">This page isn’t here.</h1>
            <p style={{ margin: '0 0 1.25rem' }}>
              The link may be old, or the address mistyped. Every kirtan is on the
              main list, and search finds them by title, composer or a line of lyrics.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link href="/" className="yd-btn yd-btn--primary yd-btn--sm">Browse the kirtans</Link>
              <Link href="/santos" className="yd-btn yd-btn--ghost yd-btn--sm">Santos biography</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
