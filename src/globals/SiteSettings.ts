// src/globals/SiteSettings.ts
import type { GlobalConfig } from 'payload';

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: () => true,           // public can read settings
    update: ({ req }) => !!req.user, // only logged-in admins/devs
  },
  fields: [
    {
        name: 'pageTitle',
        type: 'text',
        required: true,
    },
    {
        name: 'indivisibleLogo',
        type: 'upload',
        relationTo: 'media', // uses your Media collection
    },
    {
      name: 'email',
      type: 'text',
      required: true,
    },
    {
      name: 'facebookLink',
      type: 'text',
      required: true,
    },
    {
      name: 'instagramLink',
      type: 'text',
    },
    {
      name: 'footerBlurbTitle',
      type: 'text',
    },
    {
      name: 'footerBlurb',
      type: 'text',
    },
    {
      name: 'copyright',
      type: 'text',
      required: true,
    },
  ],
};
