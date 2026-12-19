import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDict, isLocale, locales, t } from '@/lib/i18n';
import { getProject, getProjects } from '@/lib/content';
import MarkdocContent from '@/components/Markdoc';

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
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const p = await getProject(slug);
  if (!p) notFound();
  const dict = getDict(lang);
  const body = p.body[lang].node.children.length > 0 ? p.body[lang] : p.body.en;

  return (
    <article className="mx-auto max-w-2xl py-14">
      <Link href={`/${lang}/projects`} className="text-sm text-accent hover:underline">
        {dict.projects.back}
      </Link>
      <p className="mt-6 text-sm text-muted">{[dict.groups[p.category], p.client, p.period].filter(Boolean).join(' · ')}</p>
      <h1 className="mt-2 text-4xl font-extrabold leading-tight tracking-tight">{t(p.name, lang)}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{t(p.summary, lang)}</p>
      {p.cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.cover} alt="" className="mt-8 w-full rounded-2xl border border-line" />
      )}
      <MarkdocContent node={body.node} />
      <div className="mt-6 flex flex-wrap gap-2">
        {p.tags.map((tag) => (
          <span key={tag} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{tag}</span>
        ))}
      </div>
      {p.url && (
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90">
          {dict.projects.visit} →
        </a>
      )}
    </article>
  );
}
