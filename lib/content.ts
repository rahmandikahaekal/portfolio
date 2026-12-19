import { reader } from './reader';

export async function getProfile() {
  return reader.singletons.profile.read();
}

export async function getSkills() {
  const all = await reader.collections.skills.all();
  return all.map((s) => ({ slug: s.slug, ...s.entry }));
}

export async function getProjects() {
  const all = await reader.collections.projects.all();
  return all
    .map((p) => ({ slug: p.slug, ...p.entry }))
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}

export async function getPosts() {
  const all = await reader.collections.posts.all();
  return all
    .filter((p) => p.entry.published)
    .map((p) => ({ slug: p.slug, ...p.entry }))
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}

export async function getPost(slug: string) {
  const p = await reader.collections.posts.read(slug, { resolveLinkedFiles: true });
  return p && p.published ? p : null;
}
