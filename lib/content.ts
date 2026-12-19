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

export async function getExperience() {
  const all = await reader.collections.experience.all();
  return all.map((e) => ({ slug: e.slug, ...e.entry })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function getServices() {
  const all = await reader.collections.services.all();
  return all.map((e) => ({ slug: e.slug, ...e.entry })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export async function getProject(slug: string) {
  return reader.collections.projects.read(slug, { resolveLinkedFiles: true });
}
