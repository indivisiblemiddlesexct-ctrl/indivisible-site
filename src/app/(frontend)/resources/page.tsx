import { getPayload } from 'payload';
import config from '@/payload.config';
import { RichText } from '@payloadcms/richtext-lexical/react'; // renderer for Lexical content

export default async function Resources() {
  const payload = await getPayload({ config });
  const resources = await payload.findGlobal({ slug: 'resources-page', depth: 2 });

  return (
    <div className="about-wrap">
      {resources?.body && (
        <div className="prose">
          <RichText data={(resources as any).body} />
        </div>
      )}
    </div>
  );
}