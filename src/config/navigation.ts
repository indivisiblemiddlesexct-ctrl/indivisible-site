export type NavLink = { href: string; label: string };

export const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/join', label: 'Join Us' },
  { href: '/resources', label: 'External Resources' },
  { href: '/updates', label: 'Updates' },
  { href: '/events', label: 'Events' },
  { href: '/gallery', label: 'Gallery' },
] as const satisfies ReadonlyArray<NavLink>;