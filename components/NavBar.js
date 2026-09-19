import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { MenuIcon, CloseIcon, LotusIcon } from './icons';

const navItems = [
  { label: 'Kirtans',   path: '/' },
  { label: 'Santos',    path: '/santos' },
  { label: 'About',     path: '/about' },
];

export default function NavBar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // The drawer is a portal-free overlay, so the body scroll lock has to be
  // released on unmount too — otherwise a route change while it is open
  // leaves the page frozen.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    const close = () => setOpen(false);
    router.events.on('routeChangeComplete', close);
    return () => router.events.off('routeChangeComplete', close);
  }, [router.events]);

  const isActive = (path) =>
    path === '/' ? router.pathname === '/' || router.pathname.startsWith('/kirtan')
                 : router.pathname.startsWith(path);

  return (
    // The drawer is a SIBLING of <header>, never a child. `.yd-nav` sets
    // backdrop-filter, which makes it the containing block for any
    // position: fixed descendant — nested, the drawer and its scrim resolved
    // top/bottom against the 68px nav instead of the viewport and opened as
    // a stub. Keep them outside the header.
    <>
      <header className="yd-nav">
        <div className="yd-nav__inner">
          <Link href="/" className="yd-nav__brand">
            <span className="yd-nav__logo"><LotusIcon width={26} height={26} /></span>
            <span>
              Kirtan Leelaarth
              <span className="yd-nav__brandsub">Amrutdhaara</span>
            </span>
          </Link>

          <nav className="yd-nav__links yd-nav__links--desktop">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`yd-nav__link ${isActive(item.path) ? 'is-active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="yd-nav__right">
            <button
              type="button"
              className="yd-iconbtn yd-nav__menubtn"
              aria-label="Open menu"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <MenuIcon />
            </button>
          </div>
        </div>

      </header>

      {open && (
        <>
          <button className="yd-drawer__scrim" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="yd-drawer" role="dialog" aria-label="Menu">
            <div className="yd-drawer__head">
              <span className="yd-drawer__title">Menu</span>
              <button type="button" className="yd-iconbtn" aria-label="Close menu" onClick={() => setOpen(false)}>
                <CloseIcon />
              </button>
            </div>
            <div className="yd-drawer__list">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`yd-drawer__link ${isActive(item.path) ? 'is-active' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
