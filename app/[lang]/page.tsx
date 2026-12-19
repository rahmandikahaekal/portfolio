import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDict, isLocale, t } from '@/lib/i18n';
import { getPosts, getProfile, getProjects, getSkills } from '@/lib/content';
import ProjectCard from '@/components/ProjectCard';

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  const [profile, skills, projects, posts] = await Promise.all([
    getProfile(),
    getSkills(),
    getProjects(),
    getPosts(),
  ]);
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const groups = ['developer', 'video'] as const;

  return (
    <>
      <section className="grid items-center gap-8 py-20 md:grid-cols-[1fr_220px]">
        <div>
          <p className="text-sm font-medium text-accent">{dict.hero.hello}</p>
          <h1 className="font-display text-5xl font-semibold leading-tight">{profile?.name}</h1>
          <p className="mt-2 text-xl text-ink/70">{profile && t(profile.role, lang)}</p>
          <p className="mt-5 max-w-xl text-lg leading-relaxed">{profile && t(profile.tagline, lang)}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/${lang}/projects`} className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:opacity-90">
              {dict.hero.viewWork}
            </Link>
            <Link href={`/${lang}/blog`} className="rounded-lg border border-ink/20 px-5 py-2.5 text-sm font-medium hover:bg-white">
              {dict.hero.readBlog}
            </Link>
          </div>
        </div>
        {profile?.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photo} alt={profile.name} className="aspect-square w-full rounded-2xl object-cover" />
        )}
      </section>

      <section id="about" className="scroll-mt-20 py-10">
        <h2 className="font-display text-3xl font-semibold">{dict.sections.about}</h2>
        <p className="mt-4 max-w-2xl whitespace-pre-line leading-relaxed">{profile && t(profile.about, lang)}</p>
      </section>

      {featured.length > 0 && (
        <section className="py-10">
          <h2 className="font-display text-3xl font-semibold">{dict.sections.featured}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <ProjectCard key={p.slug} p={p} lang={lang} dict={dict} />
            ))}
          </div>
          <Link href={`/${lang}/projects`} className="mt-6 inline-block text-sm font-medium text-accent hover:underline">
            {dict.sections.allProjects} →
          </Link>
        </section>
      )}

      <section id="skills" className="scroll-mt-20 py-10">
        <h2 className="font-display text-3xl font-semibold">{dict.sections.skills}</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          {groups.map((g) => (
            <div key={g}>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent">{dict.groups[g]}</h3>
              <ul className="space-y-3">
                {skills
                  .filter((s) => s.group === g)
                  .map((s) => (
                    <li key={s.slug}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span>{s.name}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-ink/10" role="img" aria-label={`${s.level}/5`}>
                        <div className="h-full rounded-full bg-accent" style={{ width: `${((s.level ?? 0) / 5) * 100}%` }} />
                      </div>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {posts.length > 0 && (
        <section className="py-10">
          <h2 className="font-display text-3xl font-semibold">{dict.sections.latestPosts}</h2>
          <ul className="mt-6 divide-y divide-ink/10">
            {posts.slice(0, 3).map((p) => (
              <li key={p.slug} className="py-4">
                <Link href={`/${lang}/blog/${p.slug}`} className="font-display text-xl hover:text-accent">
                  {t(p.heading, lang)}
                </Link>
                <p className="mt-1 text-sm text-ink/60">{p.date}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="contact" className="scroll-mt-20 py-10">
        <h2 className="font-display text-3xl font-semibold">{dict.sections.contact}</h2>
        <p className="mt-4">{dict.contact.text}</p>
        <ul className="mt-4 flex flex-wrap gap-4 text-sm font-medium text-accent">
          {profile?.email && (
            <li><a href={`mailto:${profile.email}`} className="hover:underline">{profile.email}</a></li>
          )}
          {profile?.socials.map((s) => (
            <li key={s.label}>
              <a href={s.url ?? undefined} target="_blank" rel="noopener noreferrer" className="hover:underline">{s.label}</a>
            </li>
          ))}
          {profile?.resumeUrl && (
            <li><a href={profile.resumeUrl ?? undefined} target="_blank" rel="noopener noreferrer" className="hover:underline">{dict.contact.resume}</a></li>
          )}
        </ul>
      </section>
    </>
  );
}
