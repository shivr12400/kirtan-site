// Small inline SVG set — keeps the bundle free of an icon dependency while
// matching the 1.8px stroke weight used across the dashboard's UI.
const base = {
  width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none',
  stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
  'aria-hidden': true,
};

export const SearchIcon = (p) => (
  <svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const CloseIcon = (p) => (
  <svg {...base} {...p}><path d="M18 6 6 18M6 6l12 12" /></svg>
);
export const MenuIcon = (p) => (
  <svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const ArrowLeft = (p) => (
  <svg {...base} {...p}><path d="M19 12H5m0 0 6-6m-6 6 6 6" /></svg>
);
export const ArrowRight = (p) => (
  <svg {...base} {...p}><path d="M5 12h14m0 0-6-6m6 6-6 6" /></svg>
);
export const MusicIcon = (p) => (
  <svg {...base} {...p}><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
);
export const ScriptIcon = (p) => (
  <svg {...base} {...p}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
);
export const StoryIcon = (p) => (
  <svg {...base} {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
);
export const LightIcon = (p) => (
  <svg {...base} {...p}><path d="M9 18h6M10 22h4" /><path d="M12 2a7 7 0 0 0-4 12.7V18h8v-3.3A7 7 0 0 0 12 2z" /></svg>
);
export const PeopleIcon = (p) => (
  <svg {...base} {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13A4 4 0 0 1 16 11" /></svg>
);
export const LotusIcon = (p) => (
  <svg {...base} {...p}><path d="M12 3c2 2.2 3 4.6 3 7 0 2.4-1 4.4-3 6-2-1.6-3-3.6-3-6 0-2.4 1-4.8 3-7z" /><path d="M12 16c-2.6 1.6-5.4 1.7-8 .4 1-2.4 2.8-4 5.4-4.6" /><path d="M12 16c2.6 1.6 5.4 1.7 8 .4-1-2.4-2.8-4-5.4-4.6" /><path d="M4 16.4c1.6 2.9 4.5 4.6 8 4.6s6.4-1.7 8-4.6" /></svg>
);
