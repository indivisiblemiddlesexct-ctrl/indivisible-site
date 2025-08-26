import type { GlobalConfig } from 'payload';

export const EventsPage: GlobalConfig = {
  slug: 'events-page',
  label: 'Events Page',
  access: {
    read: () => true,               // public page
    update: ({ req }) => !!req.user // only admins edit
  },
  fields: [
    { name: 'body',  type: 'richText', label: 'Content'},
  ],
};