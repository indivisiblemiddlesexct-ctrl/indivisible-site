import type { GlobalConfig } from 'payload';

export const JoinPage: GlobalConfig = {
  slug: 'join-page',
  label: 'Join Page',
  access: {
    read: () => true,               // public page
    update: ({ req }) => !!req.user // only admins edit
  },
  fields: [
    { name: 'body',  type: 'richText', label: 'Content'},
  ],
};