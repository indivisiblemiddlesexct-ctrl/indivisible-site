import type { GlobalConfig } from 'payload'

export const JoinForm: GlobalConfig = {
  slug: 'joinForm',
  label: 'Join Us Form',
  admin: {
    description:
      'Keep it simple: toggle the basic fields you want (Name, Phone, Address) and add extra questions below. “Question key” is generated automatically and stays stable so past applications never break.'
  },
  fields: [
    { name: 'schemaVersion', type: 'number', defaultValue: 1, admin: { readOnly: true } },
    {
      type: 'group',
      name: 'basics',
      label: 'Basic Applicant Fields',
      admin: { description: 'Turn on the fields you want. Change the labels to your liking.' },
      fields: [
        { type: 'row', fields: [] },
        {
          name: 'name',
          type: 'group',
          label: 'Full Name',
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Ask for Full Name', defaultValue: true },
            { name: 'label', type: 'text', label: 'Field label', defaultValue: 'Full Name' },
            { name: 'required', type: 'checkbox', label: 'Required', defaultValue: true },
          ],
        },
        {
            name: 'email',
            type: 'group',
            label: 'Email',
            fields: [
              { name: 'enabled', type: 'checkbox', label: 'Ask for Email', defaultValue: true },
              { name: 'label', type: 'text', label: 'Field label', defaultValue: 'Full Name' },
              { name: 'required', type: 'checkbox', label: 'Required', defaultValue: true },
            ],
          },
        {
          name: 'phone',
          type: 'group',
          label: 'Phone Number',
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Ask for Phone', defaultValue: true },
            { name: 'label', type: 'text', label: 'Field label', defaultValue: 'Phone' },
            { name: 'required', type: 'checkbox', label: 'Required', defaultValue: true },
          ],
        },
        {
          name: 'address',
          type: 'group',
          label: 'Address',
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Ask for Address', defaultValue: true },
            { name: 'label', type: 'text', label: 'Field label', defaultValue: 'Address' },
            { name: 'required', type: 'checkbox', label: 'Required', defaultValue: true },
          ],
        },
      ],
    },

    // 2) Extra Questions — extremely simple blocks
    {
      name: 'questions',
      type: 'blocks',
      required: false,
      labels: {
        singular: 'Extra Question',
        plural: 'Extra Questions',
      },
      blocks: [
        // Short text
        {
          slug: 'shortText',
          labels: { singular: 'Short text', plural: 'Short text' },
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Enabled', defaultValue: true },
            { name: 'question', type: 'text', required: true, label: 'Question' },
            {
              name: 'key',
              type: 'text',
            },
            { name: 'placeholder', type: 'text', label: 'Placeholder (optional)' },
            { name: 'required', type: 'checkbox', label: 'Required', defaultValue: false },
            { name: 'exportToSheets', type: 'checkbox', label: 'Export to Google Sheets', defaultValue: true }
          ],
        },

        // Long text / textarea
        {
          slug: 'longText',
          labels: { singular: 'Long text', plural: 'Long text' },
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Enabled', defaultValue: true },
            { name: 'question', type: 'text', required: true, label: 'Question' },
            {
              name: 'key',
              type: 'text',
            },
            { name: 'required', type: 'checkbox', label: 'Required', defaultValue: false },
            { name: 'exportToSheets', type: 'checkbox', label: 'Export to Google Sheets', defaultValue: true }
          ],
        },

        // Multiple choice (single or multi-select)
        {
          slug: 'multipleChoice',
          labels: { singular: 'Multiple choice', plural: 'Multiple choice' },
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Enabled', defaultValue: true },
            { name: 'question', type: 'text', required: true, label: 'Question' },
            { name: 'key', type: 'text' },
            { name: 'required', type: 'checkbox', label: 'Required', defaultValue: false },
            { name: 'allowMultiple', type: 'checkbox', label: 'Allow selecting more than one', defaultValue: false },
            {
              name: 'options',
              type: 'array',
              required: true,
              admin: { description: 'Add choices. Once applications exist, you can add new options but not remove existing ones.' },
              fields: [
                { name: 'label', type: 'text', required: true },
                { name: 'value', type: 'text', required: true, admin: { description: 'Permanent value saved with submissions' } },
              ],
            },
            { name: 'exportToSheets', type: 'checkbox', label: 'Export to Google Sheets', defaultValue: true }
          ],
        },

        // Yes / No
        {
          slug: 'yesNo',
          labels: { singular: 'Yes/No', plural: 'Yes/No' },
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Enabled', defaultValue: true },
            { name: 'question', type: 'text', required: true, label: 'Question' },
            { name: 'key', type: 'text' },
            { name: 'required', type: 'checkbox', label: 'Required', defaultValue: false },
            { name: 'yesLabel', type: 'text', label: 'Yes label', defaultValue: 'Yes' },
            { name: 'noLabel', type: 'text', label: 'No label', defaultValue: 'No' },
            { name: 'exportToSheets', type: 'checkbox', label: 'Export to Google Sheets', defaultValue: true }
          ],
        },
      ],
    },

    { name: 'notes', type: 'textarea', admin: { description: 'Tip: change the Question text freely. The hidden “key” stays the same so old applications keep working.' } },
  ],

  hooks: {
    beforeChange: [
      // Prevent destructive edits once there are applications
      async ({ req, data, originalDoc }) => {
        const hasOriginal = !!originalDoc
        let hasApps = false
        if (hasOriginal) {
          const existingApps = await req.payload.find({ collection: 'applications', limit: 1 })
          hasApps = existingApps.totalDocs > 0
        }

        if (hasApps && originalDoc) {
          // Disallow removing MC options; allow adding
          const oldBlocks = new Map<string, any>((originalDoc.questions || []).map((b: any) => [b.id, b]))
          for (const b of data.questions || []) {
            const old = b.id ? oldBlocks.get(b.id) : undefined
            if (b.blockType === 'multipleChoice' && old?.options?.length) {
              const oldValues = new Set(old.options.map((o: any) => o.value))
              const newValues = new Set((b.options || []).map((o: any) => o.value))
              for (const v of oldValues) {
                if (!newValues.has(v)) {
                  throw new Error(`Cannot remove choice "${v}" after applications exist. You can add new choices but cannot remove existing ones.`)
                }
              }
            }
          }
        }

        // Bump schemaVersion if any structural data changes
        if (originalDoc) {
          const prev = JSON.stringify({ basics: originalDoc.basics, questions: originalDoc.questions })
          const next = JSON.stringify({ basics: data.basics, questions: data.questions })
          if (prev !== next) {
            data.schemaVersion = (originalDoc.schemaVersion || 1) + 1
          }
        }
        return data
      },
    ],
  },
}