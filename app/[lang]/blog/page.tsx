import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDict, isLocale, t } from '@/lib/i18n';
import { getPosts } from '@/lib/content';

export default async function BlogPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  const posts = await getPosts();

  return (
    <div className="py-14">
      <h1 className="font-display text-4xl font-semibold">{dict.blog.title}</h1>
      {posts.length === 0 && <p className="mt-6 text-ink/60">{dict.blog.empty}</p>}
      <ul className="mt-8 divide-y divide-ink/10">
        {posts.map((p) => (
          <li key={p.slug} className="py-6">
            <p className="text-sm text-ink/60">{p.date}</p>
            <Link href={`/${lang}/blog/${p.slug}`} className="font-display text-2xl hover:text-accent">
              {t(p.heading, lang)}
            </Link>
            <p className="mt-2 max-w-2xl text-ink/80">{t(p.excerpt, lang)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
