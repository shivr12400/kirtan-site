import Head from 'next/head';
import Link from 'next/link';
import { santos, kirtans } from '../lib/kirtans';
import { toneOf } from '../lib/tone';
import { PeopleIcon } from '../components/icons';

export async function getStaticProps() {
  // Attach each saint's kirtans at build time so the page ships no lookup code.
  const withKirtans = santos.map((s) => ({
    ...s,
    kirtans: kirtans
      .filter((k) => k.author === s.short)
      .map((k) => ({ slug: k.slug, title: k.title })),
  }));
  return { props: { santos: withKirtans } };
}

export default function SantosPage({ santos }) {
  return (
    <>
      <Head>
        <title>Santos Biography — Kirtan Leelaarth Amrutdhaara</title>
        <meta
          name="description"
          content="Biographies of the Nand Santos — Muktanand, Brahmanand, Devanand, Nishkulanand, Premanand and Bhumanand Swami — whose kirtans fill this collection."
        />
      </Head>

      <div className="yd-main yd-page">
        <section>
          <div className="yd-sec">
            <div className="yd-sec__left">
              <span className="yd-sec__icon"><PeopleIcon width={19} height={19} /></span>
              <div>
                <h1 className="yd-sec__title">Santos Biography</h1>
                <p className="yd-sec__sub">
                  The six Nand Santos whose kirtans make up this collection
                </p>
              </div>
            </div>
          </div>

          <div className="yd-santonav">
            {santos.map((s) => (
              <a key={s.slug} href={`#${s.slug}`} className="yd-chip">
                {s.short.replace(' Swami', '')}
                <span className="yd-chip__count">{s.kirtans.length}</span>
              </a>
            ))}
          </div>
        </section>

        <div className="yd-santos">
          {santos.map((s) => (
            <article key={s.slug} id={s.slug} className="yd-card yd-santo">
              <div className="yd-santo__aside">
                {s.portrait ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.portrait} alt={s.name} className="yd-santo__portrait" loading="lazy" />
                ) : (
                  <div className="yd-santo__placeholder">{s.short.charAt(0)}</div>
                )}
                <p className="yd-santo__count">
                  {s.kirtans.length} kirtan{s.kirtans.length === 1 ? '' : 's'} in this collection
                </p>
              </div>

              <div>
                <span className={`yd-badge yd-badge--${toneOf(s.short)}`}>Sadguru</span>
                <h2 className="yd-santo__name" style={{ marginTop: '0.55rem' }}>{s.short}</h2>
                {s.alias && <p className="yd-santo__alias">{s.alias}</p>}

                <div className="yd-prose yd-santo__body">
                  {s.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                </div>

                {s.kirtans.length > 0 && (
                  <>
                    <p className="yd-footer__col-label" style={{ marginTop: '1.75rem', marginBottom: '0.75rem' }}>
                      His kirtans
                    </p>
                    <div className="yd-santo__kirtans" style={{ marginTop: 0 }}>
                      {s.kirtans.map((k) => (
                        <Link key={k.slug} href={`/kirtan/${k.slug}`} className="yd-minilink">
                          {k.title}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
