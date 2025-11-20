import type { GlobalConfig } from 'payload';

export const UpdatesPage: GlobalConfig = {
  slug: 'updates-page',
  label: 'Updates Page',
  access: {
    read: () => true,               // public page
    update: ({ req }) => !!req.user // only admins edit
  },
  fields: [
    { name: 'body',  type: 'richText', label: 'Content'},
  ],
};