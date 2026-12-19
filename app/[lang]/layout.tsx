import '../globals.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { getDict, isLocale, locales, t } from '@/lib/i18n';
import { getProfile } from '@/lib/content';
import Header from '@/components/Header';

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
  const dict = getDict(lang);
  const profile = await getProfile();
  const name = profile?.name || 'Portfolio';

  return (
    <html lang={lang}>
      <body>
        <Header lang={lang} dict={dict} name={name} />
        <main className="mx-auto max-w-5xl px-5">{children}</main>
        <footer className="mx-auto mt-24 max-w-5xl border-t border-ink/10 px-5 py-8 text-sm text-ink/60">
          © {new Date().getFullYear()} {name}. {dict.footer}
        </footer>
      </body>
    </html>
  );
}
