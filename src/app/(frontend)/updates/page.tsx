import { getPayload } from 'payload';
import config from '@/payload.config';
import { RichText } from '@payloadcms/richtext-lexical/react'; // renderer for Lexical content

export default async function Updates() {
  const payload = await getPayload({ config });
  const updates = await payload.findGlobal({ slug: 'updates-page', depth: 2 });

  return (
    <div className="about-wrap">
      {updates?.body && (
        <div className="prose">
          <RichText data={(updates as any).body} />
        </div>
      )}
    </div>
  );
}