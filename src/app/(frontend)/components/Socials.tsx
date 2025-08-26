import Link from 'next/link';
import { JSX } from "react";
import styles from './Socials.module.css'; // Import the CSS module

export default function Socials({
  facebookUrl,
  instagramUrl,
  email,
}: {
  facebookUrl?: string;
  instagramUrl?: string;
  email?: string;
}) {
  const items = [
    facebookUrl && {
      href: facebookUrl,
      label: 'Facebook',
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d="M22 12.06C22 6.49 17.52 2 12 2S2 6.49 2 12.06c0 5.01 3.66 9.16 8.44 9.94v-7.03H7.9v-2.9h2.54V9.41c0-2.5 1.49-3.88 3.77-3.88 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.62.77-1.62 1.56v1.87h2.76l-.44 2.9h-2.32v7.03C18.34 21.22 22 17.07 22 12.06z"/>
        </svg>
      ),
    },
    instagramUrl && {
      href: instagramUrl,
      label: 'Instagram',
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a5.5 5.5 0 1 1 0 11.001 5.5 5.5 0 0 1 0-11zM18 6.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"/>
        </svg>
      ),
    },
    email && {
      href: `mailto:${email}`,
      label: 'Email',
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5L4 8V6l8 5 8-5v2Z"/>
        </svg>
      ),
    },
  ].filter(Boolean) as { href: string; label: string; icon: JSX.Element }[];

  return (
    <div className={styles.socials} aria-label="Social links">
      {items.map(({ href, label, icon }) => (
        <Link
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className={styles['socials__link']}
        >
          {icon}
        </Link>
      ))}
    </div>
  );
}
