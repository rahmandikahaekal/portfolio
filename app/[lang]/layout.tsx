import '../globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { Geist, Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { isLocale, locales, t } from '@/lib/i18n';
import { getProfile } from '@/lib/content';
import { getSiteData } from '@/lib/site-data';
import Desktop from '@/os/Desktop';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', preload: false });
const geist = Geist({ subsets: ['latin'], variable: '--font-geist', preload: false });


export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const profile = await getProfile();
  const name = profile?.name || 'Portfolio';
  return {
    title: { default: name, template: `%s · ${name}` },
    description: profile ? t(profile.tagline, lang) : undefined,
    alternates: { languages: { en: '/en', id: '/id' } },
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const data = await getSiteData(lang);

  return (
    <html lang={lang} className={`${jakarta.variable} ${inter.variable} ${geist.variable}`} suppressHydrationWarning>
      <body>
        <Desktop site={data} />
        {/* konten untuk mesin pencari dan pembaca layar */}
        <div className="sr-only">
          <h1>{data.name} — {data.role}</h1>
          <p>{data.tagline}</p>
          <ul>{data.projects.map((p) => <li key={p.slug}><a href={`/${lang}/projects/${p.slug}`}>{p.title}: {p.summary}</a></li>)}</ul>
        </div>
        {children}
      </body>
    </html>
  );
}
