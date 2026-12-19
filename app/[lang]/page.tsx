import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDict, isLocale, t } from '@/lib/i18n';
import { getExperience, getPosts, getProfile, getProjects, getServices, getSkills } from '@/lib/content';
import ProjectCard from '@/components/ProjectCard';
import ServiceIcon from '@/components/ServiceIcon';

const H2 = 'text-3xl font-bold tracking-tight md:text-4xl';

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  const [profile, skills, projects, posts, experience, services] = await Promise.all([
    getProfile(),
    getSkills(),
    getProjects(),
    getPosts(),
    getExperience(),
    getServices(),
  ]);
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const role = profile ? t(profile.role, lang) : '';

  return (
    <>
      {/* Hero */}
      <section className="grid items-center gap-10 py-16 md:grid-cols-[1fr_280px] md:py-24">
        <div>
          <div className="mb-5 flex flex-wrap items-center gap-3 text-xs text-muted">
            {profile?.location && <span>{[role, profile.location].filter(Boolean).join(' · ')}</span>}
            {profile?.showBadge && profile.badge && (
              <span className="rounded-md border border-accent/40 bg-accent-soft px-2.5 py-1 font-medium text-accent">
                ● {t(profile.badge, lang)}
              </span>
            )}
          </div>
          <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
            {dict.hero.hello} {profile?.name},
            <br />
            <span className="text-accent">{role}</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{profile && t(profile.tagline, lang)}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/${lang}/projects`} className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90">
              {dict.hero.viewWork}
            </Link>
            <Link href={`/${lang}#contact`} className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold hover:bg-surface">
              {dict.hero.contactMe}
            </Link>
          </div>
        </div>
        {profile?.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photo} alt={profile.name} className="aspect-[3/4] w-full rounded-2xl border border-line object-cover" />
        ) : (
          <div className="grid aspect-[3/4] w-full place-items-center rounded-2xl border border-line bg-surface text-6xl font-extrabold text-accent">
            {(profile?.name ?? 'P').split(' ').map((w) => w[0]).slice(0, 2).join('')}
          </div>
        )}
      </section>

      {/* Proyek pilihan */}
      {featured.length > 0 && (
        <section className="border-t border-line py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className={H2}>{dict.sections.featured}</h2>
              <p className="mt-3 max-w-lg text-muted">{dict.sections.featuredSub}</p>
            </div>
            <Link href={`/${lang}/projects`} className="text-sm font-semibold hover:text-accent">
              {dict.sections.allProjects} →
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {featured.map((p) => (
              <ProjectCard key={p.slug} p={p} lang={lang} dict={dict} />
            ))}
          </div>
        </section>
      )}

      {/* Pengalaman */}
      {experience.length > 0 && (
        <section className="border-t border-line py-16">
          <h2 className={H2}>{dict.sections.experience}</h2>
          <p className="mt-3 text-muted">{dict.sections.experienceSub}</p>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {experience.map((e) => (
              <li key={e.slug} className="grid gap-2 py-6 md:grid-cols-[180px_1fr]">
                <p className="text-sm text-muted">{e.period}</p>
                <div>
                  <p className="font-semibold">
                    {e.company} <span className="font-normal text-muted">· {t(e.role, lang)}</span>
                  </p>
                  <p className="mt-2 max-w-2xl leading-relaxed text-muted">{t(e.summary, lang)}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link href={`/${lang}/about`} className="mt-6 inline-block rounded-lg border border-line px-4 py-2 text-sm font-semibold hover:bg-surface">
            {dict.sections.moreAbout}
          </Link>
        </section>
      )}

      {/* Layanan / keahlian */}
      <section id="expertise" className="scroll-mt-20 border-t border-line py-16">
        <h2 className={H2}>{dict.sections.expertise}</h2>
        <p className="mt-3 max-w-lg text-muted">{dict.sections.expertiseSub}</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {services.map((s) => (
            <div key={s.slug} className="rounded-2xl border border-line bg-surface p-5">
              <ServiceIcon name={s.icon} />
              <h3 className="mt-4 text-lg font-bold">{t(s.name, lang)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(s.description, lang)}</p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {t(s.points, lang).split('\n').filter(Boolean).map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span className="text-accent">✓</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {skills.length > 0 && (
          <div className="mt-10">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">{dict.sections.skills}</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <span key={s.slug} className="rounded-full border border-line bg-surface px-3 py-1 text-sm">
                  {s.name}
                  <span className="ml-2 text-xs text-muted">{dict.groups[s.group]}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Artikel */}
      {posts.length > 0 && (
        <section className="border-t border-line py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className={H2}>{dict.sections.latestPosts}</h2>
            <Link href={`/${lang}/blog`} className="text-sm font-semibold hover:text-accent">
              {dict.sections.allPosts} →
            </Link>
          </div>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {posts.slice(0, 3).map((p) => (
              <li key={p.slug}>
                <Link href={`/${lang}/blog/${p.slug}`} className="block py-5 hover:text-accent">
                  <p className="text-xs text-muted">
                    {[p.category, p.date, `${p.readTime} ${dict.blog.minRead}`].filter(Boolean).join(' · ')}
                  </p>
                  <p className="mt-1 text-xl font-bold tracking-tight">{t(p.heading, lang)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Kontak */}
      <section id="contact" className="scroll-mt-20 border-t border-line py-16">
        <div className="rounded-2xl border border-line bg-surface p-8 md:p-12">
          <h2 className={H2}>{dict.sections.contactTitle}</h2>
          <p className="mt-3 max-w-lg text-muted">{dict.sections.contactSub}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {profile?.email && (
              <a href={`mailto:${profile.email}`} className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90">
                {dict.contact.email}
              </a>
            )}
            {profile?.resumeUrl && (
              <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold hover:bg-bg">
                {dict.contact.resume}
              </a>
            )}
            {profile?.socials.map((s) => (
              <a key={s.label} href={s.url ?? undefined} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-line px-5 py-2.5 text-sm font-semibold hover:bg-bg">
                {s.label}
              </a>
            ))}
          </div>
          {profile?.email && <p className="mt-5 text-sm text-muted">{profile.email}</p>}
        </div>
      </section>
    </>
  );
}
