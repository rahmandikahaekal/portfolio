import Link from 'next/link';
import { t, type Bi, type Dict, type Locale } from '@/lib/i18n';

type Project = {
  slug: string;
  category: 'developer' | 'video';
  name: Bi;
  summary: Bi;
  cover: string | null;
  client: string;
  period: string;
  tags: readonly string[];
};

export default function ProjectCard({ p, lang, dict }: { p: Project; lang: Locale; dict: Dict }) {
  return (
    <Link
      href={`/${lang}/projects/${p.slug}`}
      className="group flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5 transition hover:border-accent"
    >
      <span className="w-fit rounded-md border border-line px-2 py-0.5 text-xs text-muted">{dict.groups[p.category]}</span>
      <p className="text-xs text-muted">{[p.client, p.period].filter(Boolean).join(' · ')}</p>
      <h3 className="text-xl font-bold tracking-tight">{t(p.name, lang)}</h3>
      <p className="text-sm leading-relaxed text-muted">{t(p.summary, lang)}</p>
      <span className="mt-auto pt-3 text-sm font-medium text-accent">
        {dict.projects.readCase} <span className="inline-block transition group-hover:translate-x-1">→</span>
      </span>
    </Link>
  );
}
