// The NNDYM roundel. The artwork lives in public/logo.svg and is drawn as a
// CSS mask, so it takes the accent colour like the rest of the UI and its
// 39 kB of path data stays out of the JS bundle.
export default function Logo({ className = '' }) {
  return <span className={`yd-logo ${className}`} role="img" aria-label="NNDYM" />;
}
