import type { GlobalConfig } from 'payload';

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About Page',
  access: {
    read: () => true,               // public page
    update: ({ req }) => !!req.user // only admins edit
  },
  fields: [
    { name: 'body',  type: 'richText', label: 'Content'},
  ],
};