import { t, type Bi, type Dict, type Locale } from '@/lib/i18n';

type Project = {
  category: 'developer' | 'video';
  name: Bi;
  summary: Bi;
  cover: string | null;
  url: string | null;
  tags: readonly string[];
};

export default function ProjectCard({ p, lang, dict }: { p: Project; lang: Locale; dict: Dict }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-ink/10 bg-white">
      {p.cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.cover} alt={t(p.name, lang)} className="aspect-video w-full object-cover" />
      ) : (
        <div className="flex aspect-video items-center justify-center bg-accent-soft text-sm text-accent">
          {dict.groups[p.category]}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-accent">
          {dict.groups[p.category]}
        </span>
        <h3 className="font-display text-lg font-semibold">{t(p.name, lang)}</h3>
        <p className="text-sm text-ink/70">{t(p.summary, lang)}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {p.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-paper px-2 py-0.5 text-xs">
              {tag}
            </span>
          ))}
        </div>
        {p.url && (
          <a href={p.url} target="_blank" rel="noopener noreferrer" className="pt-2 text-sm font-medium text-accent hover:underline">
            {dict.projects.visit} →
          </a>
        )}
      </div>
    </article>
  );
}
