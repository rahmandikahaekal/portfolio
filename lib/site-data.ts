import Markdoc, { type Node } from '@markdoc/markdoc';
import type { Site } from '@/os/data';
import { t, type Locale } from './i18n';
import { getExperience, getPost, getPosts, getProfile, getProject, getProjects, getSkills } from './content';
import { getContributions } from './github';

/** Kota untuk widget cuaca dan jam. Ganti sesuai lokasi Anda. */
const city = { name: 'Jakarta', short: 'JKT', lat: -6.2, lon: 106.82, tz: 'Asia/Jakarta', tzLabel: 'WIB' };

export async function getSiteData(lang: Locale): Promise<Site> {
  const [profile, projects, posts, experience, skills] = await Promise.all([
    getProfile(), getProjects(), getPosts(), getExperience(), getSkills(),
  ]);
  // Jika terjemahan kosong, pakai bahasa Inggris
  const html = (body: Record<Locale, { node: Node }>) =>
    Markdoc.renderers.html(Markdoc.transform((body[lang].node.children.length ? body[lang] : body.en).node));
  const social = (host: string) => profile?.socials.find((s) => s.url?.includes(host))?.url ?? '';
  const github = social('github.com');
  const githubUser = github.split('/').filter(Boolean).pop() ?? '';
  return {
    lang,
    name: profile?.name || 'Portfolio',
    role: t(profile?.role, lang),
    location: profile?.location ?? '',
    badge: t(profile?.badge, lang),
    showBadge: !!profile?.showBadge,
    tagline: t(profile?.tagline, lang),
    about: t(profile?.about, lang),
    photo: profile?.photo ?? '',
    email: profile?.email ?? '',
    resumeUrl: profile?.resumeUrl ?? null,
    city,
    github,
    githubUser,
    linkedin: social('linkedin.com'),
    repo: github ? `${github}/portfolio` : '',
    contributions: await getContributions(github),
    projects: await Promise.all(projects.map(async (p) => {
      const full = await getProject(p.slug);
      return {
        slug: p.slug, title: t(p.name, lang), summary: t(p.summary, lang), year: p.period || (p.date ?? '').slice(0, 4),
        role: p.category === 'video' ? 'Video Creator' : 'Developer', work: p.work, workShows: p.workShows, client: p.client, category: p.category,
        url: p.url, tags: [...p.tags], featured: p.featured, cover: p.cover, body: full ? html(full.body as never) : '',
      };
    })),
    posts: await Promise.all(posts.map(async (p) => {
      const full = await getPost(p.slug);
      return { slug: p.slug, title: t(p.heading, lang), excerpt: t(p.excerpt, lang), date: p.date ?? '', category: p.category, cover: p.cover, body: full ? html(full.body as never) : '' };
    })),
    experience: experience.map((e) => ({
      slug: e.slug, company: e.company, period: e.period, role: t(e.role, lang), summary: t(e.summary, lang),
      type: e.type, location: e.location, description: t(e.description, lang), media: e.media.map((m) => ({ ...m })),
    })),
    // file skill tidak menyimpan nama, jadi turunkan dari nama file
    skills: skills.map((s) => ({ name: s.name || s.slug.replace(/(^|-)(\w)/g, (_, d, c) => (d ? ' ' : '') + c.toUpperCase()), group: s.group })),
  };
}
