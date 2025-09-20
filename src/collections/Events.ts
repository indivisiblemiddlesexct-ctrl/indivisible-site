import type { CollectionConfig } from 'payload'

function toSlug(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function datePartFromStart(start: string | Date, tz?: string) {
  const timeZone = tz || 'America/New_York' // default
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(start))
}

// Ensures the slug is unique by appending -2, -3, ...
async function ensureUniqueSlug(base: string, req: any, currentId?: string) {
  let i = 0
  // try base first, then base-2, base-3, ...
  while (true) {
    const candidate = i === 0 ? base : `${base}-${i + 1}`
    const res = await req.payload.find({
      collection: 'events',
      where: {
        and: [
          { slug: { equals: candidate } },
          ...(currentId ? [{ id: { not_equals: currentId } }] : []),
        ],
      },
      limit: 1,
      depth: 0,
    })
    if (res.docs.length === 0) return candidate
    i += 1
  }
}

export const Events: CollectionConfig = {
  slug: 'events',
  admin: { useAsTitle: 'name' },
  access: {
    create: ({ req: { user } }) => !!user,
    read: () => true,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => !!user,
  },
  hooks: {
    // UX: compute a "preview" slug while editing
    beforeValidate: [
      async ({ data, originalDoc }) => {
        if (!data) return data
        const name = data.name ?? originalDoc?.name
        const start = data.start ?? originalDoc?.start
        const tz = data.timeZone ?? originalDoc?.timeZone
        if (name && start) {
          const datePart = datePartFromStart(start, tz)
          data.slug = `${datePart}-${toSlug(name)}`
        }
        return data
      },
    ],
    // Write-time: enforce uniqueness so Duplicate works
    beforeChange: [
      async ({ data, originalDoc, req, operation }) => {
        if (!data) return data
        const name = data.name ?? originalDoc?.name
        const start = data.start ?? originalDoc?.start
        const tz = data.timeZone ?? originalDoc?.timeZone
        if (!name || !start) return data

        const base = `${datePartFromStart(start, tz)}-${toSlug(name)}`
        // On both create & update, ensure unique (ignore self on update)
        data.slug = await ensureUniqueSlug(base, req, originalDoc?.id)

        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },

    // Slug: always derived; not editable
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Auto-generated from date + title on save',
      },
    },

    { name: 'description', type: 'textarea' },
    { name: 'body', type: 'richText', label: 'Details (Rich Text)' },

    {
      name: 'start',
      label: 'Start Date/Time',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'end',
      label: 'End Date/Time',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayAndTime' } },
      validate: (value, { siblingData }) => {
        const { start } = (siblingData as { start?: string | Date }) ?? {}
        if (value && start) {
          const s = new Date(start as any)
          const e = new Date(value as any)
          if (e < s) return 'End date/time cannot be before start date/time'
        }
        return true
      },
    },

    { name: 'location', type: 'text' },
    { name: 'image', type: 'upload', relationTo: 'media' },

    // Optional: if you want per-event tz instead of default
    // { name: 'timeZone', type: 'text', defaultValue: 'America/New_York', admin: { position: 'sidebar' } },
  ],
  timestamps: true,
  disableDuplicate: false,
}
