import { getPayload } from 'payload'
import config from '@/payload.config'
import GalleryGrid from '../components/GalleryGrid';

type GalleryItem = {
  id: string
  url: string
  description: string
}

export default async function GalleryPage() {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'gallery',
    depth: 1,
    limit: 200,
    sort: '-createdAt',
  } as any)

  const items: GalleryItem[] = (res?.docs ?? [])
    .map((d: any) => {
      const url =
        (typeof d.image === 'object' ? d.image?.url : undefined) ||
        d.imageUrl ||
        ''
      return url
        ? { id: d.id, url, description: String(d.description ?? '') }
        : null
    })
    .filter(Boolean) as GalleryItem[]

  return <GalleryGrid items={items} />
}

