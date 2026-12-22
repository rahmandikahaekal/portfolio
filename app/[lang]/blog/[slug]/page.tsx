import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, locales, t } from '@/lib/i18n';
import { getPost, getPosts } from '@/lib/content';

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
  const { slug } = await params;
  if (!(await getPost(slug))) notFound();
  return null;
}
