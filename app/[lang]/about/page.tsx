import { notFound } from 'next/navigation';
import { getDict, isLocale, t } from '@/lib/i18n';
import { getExperience, getProfile } from '@/lib/content';

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  const [profile, experience] = await Promise.all([getProfile(), getExperience()]);

  return (
    <div className="py-14">
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">{dict.about.title}</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_240px]">
        <p className="max-w-2xl whitespace-pre-line text-lg leading-relaxed">{profile && t(profile.about, lang)}</p>
        {profile?.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photo} alt={profile.name} className="aspect-[3/4] w-full rounded-2xl border border-line object-cover" />
        )}
      </div>
      <h2 className="mt-14 text-2xl font-bold tracking-tight">{dict.sections.experience}</h2>
      <ul className="mt-6 divide-y divide-line border-y border-line">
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
    </div>
  );
}
