import { getPayload } from 'payload';
import config from '@/payload.config';
import { RichText } from '@payloadcms/richtext-lexical/react'; // renderer for Lexical content

import JoinUsForm from '../components/JoinUsForm';

export default async function Join() {
  const payload = await getPayload({ config });
  const join = await payload.findGlobal({ slug: 'join-page', depth: 2 });
  const form = await payload.findGlobal({slug: 'joinForm', depth: 2});

  async function createApplication(formData: FormData) {
    'use server';
    const payload = await getPayload({ config });

    try {
      // Build answers just like your client did
      const answers: Record<string, any> = {};

      // Scalars: answers[key]
      for (const [k, v] of formData.entries()) {
        if (typeof v !== 'string') continue;
        const m = k.match(/^answers\[(.+)\]$/);
        if (m) answers[m[1]] = v;
      }

      // Arrays (multi-select): answers[key][]
      const arrays: Record<string, string[]> = {};
      for (const [k, v] of formData.entries()) {
        if (typeof v !== 'string') continue;
        const m = k.match(/^answers\[(.+)\]\[\]$/);
        if (m) (arrays[m[1]] ||= []).push(v);
      }
      for (const [k, arr] of Object.entries(arrays)) answers[k] = arr;

      const form = await payload.findGlobal({ slug: 'joinForm' })
      const formVersion = form?.schemaVersion ?? 1

      await payload.create({
        collection: 'applications',
        data: { answers, formVersion },
      });

      return { ok: true as const };
    } catch (e: any) {
      // Surface hook validation errors (e.g., missing required, invalid choice)
      return { ok: false as const, message: e?.message || 'Submission failed' };
    }
  }

  return (
    <div className="about-wrap">
      {join?.body && (
        <div className="prose">
          <RichText data={(join as any).body} />
        </div>
      )}
      <JoinUsForm form={form} submitAction={createApplication}/>
    </div>
  );
}