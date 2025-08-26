import type { GlobalConfig } from 'payload';

export const ResourcesPage: GlobalConfig = {
  slug: 'resources-page',
  label: 'Resources Page',
  access: {
    read: () => true,               // public page
    update: ({ req }) => !!req.user // only admins edit
  },
  fields: [
    { name: 'body',  type: 'richText', label: 'Content'},
  ],
};