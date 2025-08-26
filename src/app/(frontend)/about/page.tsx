import { getPayload } from 'payload';
import config from '@/payload.config';
import { RichText } from '@payloadcms/richtext-lexical/react'; // renderer for Lexical content

export default async function About() {
  const payload = await getPayload({ config });
  const about = await payload.findGlobal({ slug: 'about-page', depth: 2 });

  return (
    <div className="about-wrap">
      {about?.body && (
        <div className="prose">
          <RichText data={(about as any).body} />
        </div>
      )}
    </div>
  );
}