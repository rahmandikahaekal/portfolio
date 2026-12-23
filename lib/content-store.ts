/* Baca/tulis file konten untuk form di /admin.
   Lokal: langsung ke disk. Mode GitHub: satu commit ke main memakai env GITHUB_CONTENT_TOKEN. */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const isGithub = process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github';
const API = 'https://api.github.com/repos/rahmandikahaekal/portfolio';

export class SaveError extends Error {}
export const hash = (text: string) => createHash('sha256').update(text).digest('hex');
const stale = () => new SaveError('Isi sudah berubah sejak form ini dibuka. Muat ulang halaman, lalu ulangi.');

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
  if (!res.ok) throw new SaveError(`GitHub menjawab ${res.status}. Coba lagi.`);
  return init.raw ? res.text() : res.json();
}

/** Isi terbaru; di mode GitHub diambil dari repo, bukan dari file hasil build yang bisa tertinggal. */
export async function readContent(file: string, ref = 'main'): Promise<string> {
  return isGithub ? github(`/contents/${file}?ref=${ref}`, { raw: true }) : readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), file), 'utf8');
}

/** `data: null` menghapus file. `base` = hash isi saat form dibuka, supaya perubahan lain tidak tertimpa. */
export async function saveContent(files: { path: string; data: Buffer | null }[], message: string, base: { path: string; hash: string }) {
  if (!isGithub) {
    if (hash(await readContent(base.path)) !== base.hash) throw stale();
    for (const f of files) {
      const full = path.join(/*turbopackIgnore: true*/ process.cwd(), f.path);
      if (f.data) {
        await mkdir(path.dirname(full), { recursive: true });
        await writeFile(full, f.data);
      } else await rm(full, { force: true });
    }
    return;
  }
  const head: string = (await github('/git/ref/heads/main')).object.sha;
  if (hash(await readContent(base.path, head)) !== base.hash) throw stale();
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
