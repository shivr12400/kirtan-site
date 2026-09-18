import Link from 'next/link';
import { LotusIcon } from './icons';

const links = [
  { label: 'All Kirtans',       href: '/' },
  { label: 'Santos Biography',  href: '/santos' },
  { label: 'About the Book',    href: '/about' },
];

export default function Footer() {
  return (
    <footer className="yd-footer">
      <div className="yd-footer__inner">
        <div>
          <div className="yd-footer__brand">
            <span style={{ color: 'var(--accent-deep)' }}><LotusIcon width={24} height={24} /></span>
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
          <p className="yd-footer__col-label">Publisher</p>
          <span className="yd-footer__link">Shree Kutch Satsang<br />Swaminarayan Temple</span>
          <span className="yd-footer__link">Kenton, Harrow — UK</span>
        </div>
      </div>
      <div className="yd-footer__bottom">
        Text and artwork © 2008 Shree Kutch Satsang Swaminarayan Temple, Kenton&nbsp;Harrow.
        Published 4th May 2008 (Chaitra Vad 14, Samvat 2064).
      </div>
    </footer>
  );
}
