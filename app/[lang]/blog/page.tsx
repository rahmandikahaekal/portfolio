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
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">{dict.blog.title}</h1>
      {posts.length === 0 && <p className="mt-6 text-muted">{dict.blog.empty}</p>}
      <ul className="mt-8 divide-y divide-line">
        {posts.map((p) => (
          <li key={p.slug} className="py-6">
            <p className="text-sm text-muted">{p.date}</p>
            <Link href={`/${lang}/blog/${p.slug}`} className="text-2xl font-bold tracking-tight hover:text-accent">
              {t(p.heading, lang)}
            </Link>
            <p className="mt-2 max-w-2xl text-muted">{t(p.excerpt, lang)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
