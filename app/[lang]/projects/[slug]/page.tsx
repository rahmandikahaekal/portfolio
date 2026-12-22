import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, locales, t } from '@/lib/i18n';
import { getProject, getProjects } from '@/lib/content';

export async function generateStaticParams() {
  const projects = await getProjects();
  return locales.flatMap((lang) => projects.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const p = await getProject(slug);
  return p ? { title: t(p.name, lang), description: t(p.summary, lang) } : {};
}

export default async function ProjectPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug } = await params;
  if (!(await getProject(slug))) notFound();
  return null;
}
