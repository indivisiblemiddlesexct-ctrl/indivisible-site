import Link from 'next/link';
import Image from 'next/image';
import styles from './Brand.module.css'; // Import the CSS module

export function splitTitle(title?: string) {
  if (!title) return { top: '', bottom1: '', bottom2: '' };
  const words = title.trim().replace(/\s+/g, ' ').split(' ');
  if (words.length <= 2) return { top: words.join(' '), bottom1: '', bottom2: '' };
  return { top: words[0], bottom1: words[1], bottom2: words.slice(2).join(' ') };
}

export default function Brand({ name, logoUrl }: { name?: string; logoUrl?: string }) {
  const { top, bottom1, bottom2 } = splitTitle(name);
  return (
    <Link className={styles.brand} href="/">
      {logoUrl && (
        <span className={styles['brand-mark']} aria-hidden>
          <Image src={logoUrl} alt={name ?? 'Logo'} width={80} height={80} />
        </span>
      )}
      <span className={styles['brand-text']}>
        <span className={styles['brand-line--top']}>{top}</span>
        {bottom1 && <span className={styles['brand-line--bottom1']}>{bottom1}</span>}
        {bottom2 && <span className={styles['brand-line--bottom2']}>{bottom2}</span>}
      </span>
    </Link>
  );
}
