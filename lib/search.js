/**
 * Ranked search over a lightweight kirtan index (see pages/index.js).
 * Scoring keeps title matches above lyric matches, so typing a few letters of
 * a kirtan's name doesn't bury it under songs that merely mention the word.
 */
export function searchKirtans(list, query, author) {
  const pool = author ? list.filter((k) => k.author === author) : list;
  const q = query.trim().toLowerCase();
  if (!q) return pool;

  const terms = q.split(/\s+/);
  const scored = [];

  for (const k of pool) {
    const title = k.title.toLowerCase();
    let score = 0;
    let all = true;

    for (const t of terms) {
      let s = 0;
      if (title.startsWith(t)) s = 100;
      else if (title.includes(t)) s = 60;
      else if (k.altTitle.toLowerCase().includes(t)) s = 45;
      // Not every kirtan has a composer — the Sanskrit stotra is unattributed,
      // so both of these fall back to its `form` label instead.
      else if ((k.author || k.form || '').toLowerCase().includes(t)) s = 30;
      else if (k.raags.join(' ').toLowerCase().includes(t)) s = 25;
      else if (k.searchText.includes(t)) s = 10;
      if (!s) { all = false; break; }
      score += s;
    }
    if (all) scored.push([score, k]);
  }

  return scored.sort((a, b) => b[0] - a[0] || a[1].n - b[1].n).map(([, k]) => k);
}

/** Wrap every query-term hit in <mark> for the result list. */
export function highlight(text, query) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return text;
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'ig');
  return text.split(re).map((part, i) =>
    terms.includes(part.toLowerCase()) ? <mark key={i}>{part}</mark> : part
  );
}
