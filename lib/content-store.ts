/* Baca/tulis file konten untuk form di /admin.
   Lokal: langsung ke disk. Mode GitHub: satu commit ke main memakai env GITHUB_CONTENT_TOKEN. */
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rm, rmdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const isGithub = process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github';
const API = 'https://api.github.com/repos/rahmandikahaekal/portfolio';

export class SaveError extends Error {}
export const hash = (text: string | null) => (text === null ? '' : createHash('sha256').update(text).digest('hex'));
const stale = () => new SaveError('Isi sudah berubah sejak form ini dibuka. Muat ulang halaman, lalu ulangi.');
const local = (file: string) => path.join(/*turbopackIgnore: true*/ process.cwd(), file);
const missing = (e: unknown) => {
  if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
  throw e;
};

async function github(url: string, init: { method?: string; body?: unknown; raw?: boolean } = {}) {
  const token = process.env.GITHUB_CONTENT_TOKEN;
  if (!token) throw new SaveError('GITHUB_CONTENT_TOKEN belum diisi di Netlify.');
  const res = await fetch(API + url, {
    method: init.method,
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, Accept: init.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
  });
  if (res.status === 401 || res.status === 403) throw new SaveError('GitHub menolak token. Cek masa berlaku dan izin Contents: Read and write.');
  if (res.status === 422 && init.method === 'PATCH') throw stale();
  if (res.status === 404 && !init.method) return null;
  if (!res.ok) throw new SaveError(`GitHub menjawab ${res.status}. Coba lagi.`);
  return init.raw ? res.text() : res.json();
}

/** Isi terbaru (null kalau tidak ada); di mode GitHub diambil dari repo, bukan dari hasil build yang bisa tertinggal. */
export async function readContent(file: string, ref = 'main'): Promise<string | null> {
  return isGithub ? github(`/contents/${file}?ref=${ref}`, { raw: true }) : readFile(local(file), 'utf8').catch(missing);
}

/** Semua file langsung di dalam satu folder. */
export async function listFiles(dir: string): Promise<string[]> {
  if (isGithub) {
    const entries: { type: string; path: string }[] = (await github(`/contents/${dir}?ref=main`)) ?? [];
    return entries.filter((e) => e.type === 'file').map((e) => e.path);
  }
  const entries = (await readdir(local(dir), { withFileTypes: true }).catch(missing)) ?? [];
  return entries.filter((e) => e.isFile()).map((e) => `${dir}/${e.name}`);
}

/** Nama subfolder di dalam satu folder. */
export async function listDirs(dir: string): Promise<string[]> {
  if (isGithub) {
    const entries: { type: string; name: string }[] = (await github(`/contents/${dir}?ref=main`)) ?? [];
    return entries.filter((e) => e.type === 'dir').map((e) => e.name);
  }
  const entries = (await readdir(local(dir), { withFileTypes: true }).catch(missing)) ?? [];
  return entries.filter((e) => e.isDirectory()).map((e) => e.name);
}

/** `data: null` menghapus file. `base` = hash isi saat form dibuka ('' = belum ada), supaya perubahan lain tidak tertimpa. */
export async function saveContent(files: { path: string; data: Buffer | null }[], message: string, base: { path: string; hash: string }[]) {
  const unchanged = async (ref?: string) => {
    for (const b of base) if (hash(await readContent(b.path, ref)) !== b.hash) throw stale();
  };
  if (!isGithub) {
    await unchanged();
    for (const f of files) {
      if (f.data) {
        await mkdir(path.dirname(local(f.path)), { recursive: true });
        await writeFile(local(f.path), f.data);
      } else {
        await rm(local(f.path), { force: true });
        // buang folder yang jadi kosong
        for (let dir = path.dirname(f.path); dir.split('/').length > 2; dir = path.dirname(dir)) if (!(await rmdir(local(dir)).then(() => true, () => false))) break;
      }
    }
    return;
  }
  const head: string = (await github('/git/ref/heads/main')).object.sha;
  await unchanged(head);
  const tree = [];
  for (const f of files) {
    const sha = f.data ? (await github('/git/blobs', { method: 'POST', body: { content: f.data.toString('base64'), encoding: 'base64' } })).sha : null;
    tree.push({ path: f.path, mode: '100644', type: 'blob', sha });
  }
  const baseTree = (await github(`/git/commits/${head}`)).tree.sha;
  const newTree = await github('/git/trees', { method: 'POST', body: { base_tree: baseTree, tree } });
  const commit = await github('/git/commits', { method: 'POST', body: { message, tree: newTree.sha, parents: [head] } });
  await github('/git/refs/heads/main', { method: 'PATCH', body: { sha: commit.sha, force: false } });
}
