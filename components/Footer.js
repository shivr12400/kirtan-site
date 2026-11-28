import Link from 'next/link';
import Logo from './Logo';

const links = [
  { label: 'All Kirtans',       href: '/' },
  { label: 'Santos Biography',  href: '/santos' },
  { label: 'About',             href: '/about' },
];

export default function Footer() {
  return (
    <footer className="yd-footer">
      <div className="yd-footer__inner">
        <div>
          <div className="yd-footer__brand">
            <Logo className="yd-footer__logo" />
            <span className="yd-footer__name">Kirtan Leelaarth Amrutdhaara</span>
          </div>
          <p className="yd-footer__tagline">
            The kirtans of the Nand Santos — each with the story behind its
            composition (Leela) and the meaning within its lyrics (Arth).
          </p>
        </div>

        <div>
          <p className="yd-footer__col-label">Browse</p>
          {links.map(({ label, href }) => (
            <Link key={href} href={href} className="yd-footer__link">{label}</Link>
          ))}
        </div>

        <div>
          <p className="yd-footer__col-label">Presented by</p>
          <p className="yd-footer__text">
            <strong>NNDYM</strong>
            Nar Narayan Dev Yuvak Mandal
          </p>
        </div>
      </div>
    </footer>
  );
}
