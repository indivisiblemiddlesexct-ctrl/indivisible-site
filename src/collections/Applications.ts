import type { CollectionConfig, CollectionAfterChangeHook } from 'payload'
import { upsertApplicationRow } from '@/lib/exportApplicationsToSheets';
import { factchecktools } from 'googleapis/build/src/apis/factchecktools';

const exportOnAccept: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  try {
    if (!process.env.GOOGLE_SHEETS_SPREADSHEET_ID) return doc;

    const wasAccepted = previousDoc?.status === 'accepted';
    const isAccepted = doc.status === 'accepted';

    // Only on transition to accepted
    if (!isAccepted || wasAccepted) return doc;

    await upsertApplicationRow(req.payload, doc);
  } catch (err) {
    req.payload.logger.warn({ err }, 'Failed to upsert application to Google Sheets');
  }
  return doc; 
};

export const Applications: CollectionConfig = {
  slug: 'applications',
  admin: { useAsTitle: 'name' },
  access: {
    create: () => true, // public can submit
    read: ({ req: { user } }) => !!user, // only admins read
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => !!user,
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Accepted', value: 'accepted' },
        { label: 'Rejected', value: 'rejected' },
      ],
      index: true,
      admin: { position: 'sidebar'},
    },
    { name: 'name', type: 'text', index: true, access: {update: () => false} },
    { name: 'email', type: 'text', index: true, access: {update: () => false} },
    { name: 'phone', type: 'text', index: true, access: {update: () => false} },
    { name: 'address', type: 'text', index: true, access: {update: () => false} },

    { name: 'formVersion', type: 'number', required: true, access: {update: () => false} },
    { name: 'answers', type: 'json', required: true, access: {update: () => false} },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        const form = await req.payload.findGlobal({ slug: 'joinForm' })

        // Build runtime schema from Global
        const requiredKeys = new Set<string>()
        const allowedKeys = new Set<string>()

        // Basics
        const basics = form?.basics || {}
        const basicsSpec: Array<{ key: 'name' | 'email' | 'phone' | 'address'; cfg: any }> = [
          { key: 'name', cfg: basics.name || {} },
          { key: 'email', cfg: basics.email || {} },
          { key: 'phone', cfg: basics.phone || {} },
          { key: 'address', cfg: basics.address || {} },
        ]
        for (const { key, cfg } of basicsSpec) {
          if (cfg.enabled) {
            allowedKeys.add(key)
            if (cfg.required) requiredKeys.add(key)
          }
        }

        // Extra questions
        for (const q of form?.questions || []) {
          if (!q.enabled) continue
          if (!q.key) continue
          allowedKeys.add(q.key)
          if (q.required) requiredKeys.add(q.key)
        }

        // Validate and clean answers
        const answers = data.answers || {}
        const cleaned: Record<string, any> = {}

        // Required check
        for (const rk of requiredKeys) {
          const val = answers[rk]
          if (val === undefined || val === null || val === '') {
            throw new Error(`Missing required field: ${rk}`)
          }
        }

        // Type validation for extra questions
        const byKey = new Map<string, any>((form?.questions || []).map((q: any) => [q.key, q]))
        for (const [k, v] of Object.entries(answers)) {
          if (!allowedKeys.has(k)) continue // strip unknown keys silently
          const spec = byKey.get(k)
          if (spec) {
            switch (spec.blockType) {
              case 'shortText':
              case 'longText':
                if (v != null && typeof v !== 'string') throw new Error(`Field ${k} must be text`)
                break
              case 'yesNo':
                if (typeof v !== 'boolean') {
                  if (v === 'true' || v === 'false') {
                    answers[k] = v === 'true'
                  } else {
                    throw new Error(`Field ${k} must be Yes/No`)
                  }
                }
                break
              case 'multipleChoice': {
                const values = Array.isArray(v) ? v : [v]
                const allowed = new Set((spec.options || []).map((o: any) => o.value))
                for (const vv of values) {
                  if (!allowed.has(vv)) throw new Error(`Invalid choice for ${k}: ${vv}`)
                }
                if (!spec.allowMultiple && values.length > 1) {
                  throw new Error(`Field ${k} allows only one choice`)
                }
                answers[k] = spec.allowMultiple ? values : values[0]
                break
              }
            }
          }
          cleaned[k] = answers[k]
        }

        // Denormalize basics
        data.name = cleaned.name ?? data.name
        data.email = cleaned.email ?? data.email
        data.phone = cleaned.phone ?? data.phone
        data.address = cleaned.address ?? data.address

        data.answers = cleaned
        data.formVersion = form?.schemaVersion || 1
        return data
      },
    ],
    afterChange: [exportOnAccept],
  },
}