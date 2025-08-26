'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import styles from './GalleryGrid.module.css'

type GalleryItem = { id: string; url: string; description: string }

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState<GalleryItem | null>(null)

  // Close on ESC
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setActive(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Toggle a class on <body> when modal is open
  useEffect(() => {
    const cls = 'lightbox-open'
    if (active) {
      document.body.classList.add(cls)
    } else {
      document.body.classList.remove(cls)
    }
    // Safety cleanup if component unmounts while open
    return () => document.body.classList.remove(cls)
  }, [active])

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Gallery</h1>

      <div className={styles.grid}>
        {items.map(item => (
          <button
            key={item.id}
            className={styles.tile}
            onClick={() => setActive(item)}
            aria-label={`Open image: ${item.description}`}
          >
            <Image
              src={item.url}
              alt={item.description}
              fill
              sizes="(max-width: 650px) 100vw, (max-width: 1000px) 50vw, 25vw"
            />
          </button>
        ))}
      </div>

      {active && (
        <div
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={() => setActive(null)}
        >
          <div
            className={styles.modalInner}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className={styles.close}
              onClick={() => setActive(null)}
              aria-label="Close"
            >
              ×
            </button>

            <div className={styles.modalMedia}>
              <Image
                src={active.url}
                alt={active.description}
                fill
                sizes="90vw"
                priority
              />
            </div>

            <figcaption className={styles.modalCaption}>
              {active.description}
            </figcaption>
          </div>
        </div>
      )}
    </div>
  )
}

