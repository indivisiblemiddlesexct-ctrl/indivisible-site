import Link from 'next/link';
import Socials from './Socials';
import styles from './Footer.module.css'; // Import the CSS module
import { navLinks as links } from '@/config/navigation';

type SocialsData = { facebookUrl?: string; instagramUrl?: string; email?: string };

export default function Footer({
  socials,
  blurb,
  brandName
}: {
  socials?: SocialsData;
  blurb?: { title?: string | null; text?: string | null};
  brandName?: string;
}) {
  return (
    <footer className={styles['site-footer']}>
      <div className={`${styles.container} ${styles['footer__inner']}`}>
        {/* Left: pages */}
        <nav className={styles['footer__nav']} aria-label="Footer">
          <h4 className={styles['footer__heading']}>Pages</h4>
          <ul className={styles['footer__list']}>
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={styles['footer__link']}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Middle: socials */}
        <div className={styles['footer__socials']}>
          <h4 className={styles['footer__heading']}>Connect</h4>
          <Socials {...(socials || {})} />
        </div>

        {/* Right: blurb */}
        <div className={styles['footer__blurb']}>
          {blurb?.title && <h4 className={styles['footer__heading']}>{blurb.title}</h4>}
          {blurb?.text && <p className={styles['footer__text']}>{blurb.text}</p>}
        </div>
      </div>
      <div className={styles['footer__bottom']}>
        <div className={styles.container}>
          <small>© {new Date().getFullYear()} {brandName}</small>
        </div>
      </div>
    </footer>
  );
}
