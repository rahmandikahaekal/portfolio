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
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">{dict.projects.title}</h1>
      <p className="mt-3 text-muted">{dict.projects.sub}</p>
      {projects.length === 0 && <p className="mt-8 text-muted">{dict.projects.empty}</p>}
      {groups.map((g) => {
        const items = projects.filter((p) => p.category === g);
        if (!items.length) return null;
        return (
          <section key={g} className="mt-10">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-accent">{dict.groups[g]}</h2>
            <div className="grid gap-5 md:grid-cols-2">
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
