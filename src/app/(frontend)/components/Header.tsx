'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Socials from './Socials';
import Brand from './Brand';
import PrimaryNav from './PrimaryNav';
import styles from './Header.module.css'; // Import the CSS module
import { navLinks } from '@/config/navigation';

type Brand = { name?: string; logoUrl?: string };
type SocialsData = { facebookUrl?: string; instagramUrl?: string; email?: string };

export default function Header({
  brand,
  socials,
}: {
  brand: Brand;
  socials?: SocialsData; 
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  // Close on route change
  useEffect(() => { setOpen(false); }, [pathname]);

  // Close on outside click (not when clicking toggle or inside menu)
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const target = e.target as Node;
      if (menuRef.current?.contains(target)) return;
      if (toggleRef.current?.contains(target)) return;
      setOpen(false);
    }
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setOpen(false); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className={styles['site-header']}>
      <div className={`${styles.container} ${styles['nav-wrap']}`}>
        <div className={styles.brand}>
          <Brand name={brand?.name} logoUrl={brand?.logoUrl} />
        </div>

        <div className={styles.socials}>
          <Socials {...(socials || {})} />
        </div>

        <button
          ref={toggleRef}
          className={styles['nav-toggle']}
          aria-label="Toggle navigation"
          aria-controls="primary-nav"
          aria-expanded={open}
          onClick={() => setOpen(v => !v)}
        >
          <span className={styles.bar} />
          <span className={styles.bar} />
          <span className={styles.bar} />
        </button>

        <div className={styles.primaryNav}>
          <PrimaryNav
            links={navLinks}
            pathname={pathname}
            open={open}
            menuRef={menuRef}
          />
        </div>
      </div>
    </header>
  );
}