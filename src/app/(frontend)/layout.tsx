import React from 'react'
import './styles.css'
import Header from './components/Header';
import Footer from './components/Footer';

import { getPayload } from 'payload';
import config from '@/payload.config';

export const dynamic = 'force-dynamic';

export const metadata = {
  description: 'Local Indivisible group in Middlesex County, Connecticut. Join us in taking action to defend democracy and promote progressive values.',
  title: 'Indivisible - Middlesex Connecticut',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  const payload = await getPayload({ config });
  const settings = await payload.findGlobal({
    slug: 'site-settings',
    depth: 1, // ensures brandLogo is populated with its document (and .url)
  });

  const logoUrl =
    typeof (settings as any)?.indivisibleLogo === 'object'
      ? (settings as any).indivisibleLogo?.url
      : undefined;

  const socials = {
    facebookUrl: (settings as any)?.facebookLink || undefined,
    instagramUrl: (settings as any)?.instagramLink || undefined,
    email: (settings as any)?.email || undefined,
  };

  return (
    <html lang="en">
      <body>
      <Header brand={{ name: settings?.pageTitle, logoUrl }} socials={socials} />
      <main>{children}</main>
      <Footer socials={socials} blurb = {{title: settings?.footerBlurbTitle, text: settings?.footerBlurb}} brandName={settings?.copyright}/>
      </body>
    </html>
  )
}
