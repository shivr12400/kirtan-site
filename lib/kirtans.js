// Server-side data access. Anything importing this pulls in the full book, so
// pages use it from getStaticProps / getStaticPaths only.
import kirtans from '../data/kirtans.json';
import santos from '../data/santos.json';

export { kirtans, santos };

export const getKirtan = (slug) => kirtans.find((k) => k.slug === slug) || null;

export function neighbours(slug) {
  const i = kirtans.findIndex((k) => k.slug === slug);
  return {
    prev: i > 0 ? pick(kirtans[i - 1]) : null,
    next: i >= 0 && i < kirtans.length - 1 ? pick(kirtans[i + 1]) : null,
  };
}

const pick = (k) => ({ slug: k.slug, title: k.title });

/** The trimmed shape the search page ships to the browser. */
export const searchIndex = () =>
  kirtans.map((k) => ({
    n: k.n,
    slug: k.slug,
    title: k.title,
    altTitle: k.altTitle,
    author: k.author,
    form: k.form,
    raags: k.raags,
    opening: k.parts[0]?.english?.[0]?.[0] || '',
    searchText: k.searchText,
  }));
