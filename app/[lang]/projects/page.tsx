import type { Metadata } from 'next';
import { getDict, isLocale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDict(lang).projects.title } : {};
}

export default function Page() {
  return null;
}
