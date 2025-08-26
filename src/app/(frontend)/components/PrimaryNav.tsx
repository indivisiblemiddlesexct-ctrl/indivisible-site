import Link from 'next/link';
import styles from './PrimaryNav.module.css'; // Import the CSS module

type LinkItem = { href: string; label: string };

export default function PrimaryNav({
  links,
  pathname,
  open,
  menuRef,
}: {
  links: ReadonlyArray<LinkItem>;
  pathname: string;
  open: boolean;
  menuRef: React.RefObject<HTMLElement | null>;
}) {
  return (
    <nav
      id="primary-nav"
      className={`${styles.nav} ${open ? styles.open : ''}`}
      aria-label="Primary"
      ref={menuRef as any}
    >
      <ul className={styles['nav-list']}>
        {links.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                className={`${styles['nav-link']} ${active ? styles['nav-link--active'] : ''}`}
                data-active={active ? 'true' : 'false'}
                aria-current={active ? 'page' : undefined}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
