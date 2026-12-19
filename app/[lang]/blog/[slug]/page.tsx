import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDict, isLocale, locales, t } from '@/lib/i18n';
import { getPost, getPosts } from '@/lib/content';
import MarkdocContent from '@/components/Markdoc';

export async function generateStaticParams() {
  const posts = await getPosts();
  return locales.flatMap((lang) => posts.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const post = await getPost(slug);
  if (!post) return {};
  return { title: t(post.heading, lang), description: t(post.excerpt, lang) };
}

export default async function PostPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const post = await getPost(slug);
  if (!post) notFound();
  const dict = getDict(lang);
  // Jika terjemahan kosong, pakai bahasa Inggris
  const body = post.body[lang].node.children.length > 0 ? post.body[lang] : post.body.en;
  const { node } = body;

  return (
    <article className="mx-auto max-w-2xl py-14">
      <Link href={`/${lang}/blog`} className="text-sm text-accent hover:underline">
        {dict.blog.back}
      </Link>
      <p className="mt-6 text-sm text-muted">{post.date}</p>
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl leading-tight">{t(post.heading, lang)}</h1>
      {post.cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.cover} alt="" className="mt-6 w-full rounded-2xl border border-line" />
      )}
      <MarkdocContent node={node} />
    </article>
  );
}
