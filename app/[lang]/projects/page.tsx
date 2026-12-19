import { notFound } from 'next/navigation';
import { getDict, isLocale } from '@/lib/i18n';
import { getProjects } from '@/lib/content';
import ProjectCard from '@/components/ProjectCard';

export default async function ProjectsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  const projects = await getProjects();
  const groups = ['developer', 'video'] as const;

  return (
    <div className="py-14">
      <h1 className="font-display text-4xl font-semibold">{dict.nav.projects}</h1>
      {projects.length === 0 && <p className="mt-6 text-ink/60">{dict.projects.empty}</p>}
      {groups.map((g) => {
        const items = projects.filter((p) => p.category === g);
        if (!items.length) return null;
        return (
          <section key={g} className="mt-10">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-accent">{dict.groups[g]}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <ProjectCard key={p.slug} p={p} lang={lang} dict={dict} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
