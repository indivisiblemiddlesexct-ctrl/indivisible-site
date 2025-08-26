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
  // en-CA yields YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(start))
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
    // Compute slug from start date + title for nice UX while editing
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
    // Enforce the rule again on write (prevents API attempts to set slug)
    beforeChange: [
      async ({ data, originalDoc }) => {
        if (!data) return data
        const name = data.name ?? originalDoc?.name
        const start = data.start ?? originalDoc?.start
        const tz = data.timeZone ?? originalDoc?.timeZone
        if (!name || !start) return data // field validations will catch missing requireds
        const datePart = datePartFromStart(start, tz)
        data.slug = `${datePart}-${toSlug(name)}`
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },

    // Slug: always derived from start date + title; not editable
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
    { name: 'body', type: 'richText', label: 'Details (Rich Text)', required: false },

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
  ],
  timestamps: true,
  disableDuplicate: false,
}
