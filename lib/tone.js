// Composer → accent, kept free of any data import so pages that only need a
// badge colour don't pull the whole book into their client bundle.
export const AUTHOR_TONE = {
  'Muktanand Swami':    'coral',
  'Brahmanand Swami':   'mint',
  'Premanand Swami':    'lilac',
  'Nishkulanand Swami': 'sun',
  'Devanand Swami':     'sky',
  'Bhumanand Swami':    'sage',
};

export const AUTHORS = Object.keys(AUTHOR_TONE);

export const toneOf = (author) => AUTHOR_TONE[author] || 'neutral';
