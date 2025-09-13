import type { GlobalConfig } from 'payload';

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home Page',
  access: {
    read: () => true,          // public homepage
    update: ({ req }) => !!req.user, // admins only
  },
  fields: [
    // HERO
    {
      name: 'hero',
      label: 'Hero',
      type: 'group',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'subtitle', type: 'textarea' },
        { name: 'image', type: 'upload', relationTo: 'media' },
        {
          name: 'cta',
          label: 'Call to Action',
          type: 'group',
          fields: [
            { name: 'label', type: 'text' },
            { name: 'href', type: 'text', admin: { description: 'e.g. /join or https://…' } },
          ],
        },
        { name: 'bannerContent', type: 'richText', label: 'Banner Content' },
        { name: 'bannerImage', type: 'upload', relationTo: 'media' },
        {
          name: 'bannerLinkPrimary',
          label: 'Primary Banner Link',
          type: 'group',
          fields: [
            { name: 'label', type: 'text' },
            { name: 'href', type: 'text', admin: { description: 'e.g. /join or https://…' } },
          ],
        },
        {
          name: 'bannerLinkSecondary',
          label: 'Secondary Banner Link',
          type: 'group',
          fields: [
            { name: 'label', type: 'text' },
            { name: 'href', type: 'text', admin: { description: 'e.g. /join or https://…' } },
          ],
        },
      ],
    },
  ],
};
