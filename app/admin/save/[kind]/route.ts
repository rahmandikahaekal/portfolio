import { entryFiles, fromSlug, isKind, isSlug, schema, slugify, type Kind } from '../../../../lib/admin-schema';
import { listDirs, listFiles, readContent, saveContent, SaveError } from '../../../../lib/content-store';
import { fail, isUrl, readImage, refuse } from '../../../../lib/upload';

type Change = { path: string; data: Buffer | null };
type Media = { title: string; image: string | null; url: string | null; key: string };
const MAX_UPLOAD = 4 * 1024 * 1024; // batas kiriman fungsi Netlify

export async function POST(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const refused = await refuse(req);
  if (refused) return refused;
  const { kind } = await params;
  if (!isKind(kind)) return fail('Jenis konten tidak dikenal.', 404);
  try {
    const form = await req.formData();
    const slug = String(form.get('slug') ?? '');
    if (slug && !isSlug(slug)) return fail('Alamat entri tidak sah.');
    return form.get('action') === 'delete' ? await remove(kind, slug, form) : await save(kind, slug, form);
  } catch (error) {
    if (error instanceof SaveError) return fail(error.message, 502);
    console.error(error);
    return fail('Gagal menyimpan. Coba lagi.', 500);
  }
}

const baseOf = (kind: Kind, slug: string, form: FormData) => {
  const hashes = form.getAll('base').map(String);
  return entryFiles(kind, slug).all.map((path, i) => ({ path, hash: hashes[i] ?? '' }));
};

async function remove(kind: Kind, slug: string, form: FormData) {
  if (!slug) return fail('Entri tidak ditemukan.');
  if (kind === 'experience') {
    for (const project of await listDirs('content/projects')) {
      const raw = await readContent(entryFiles('projects', project).json);
      if (raw && JSON.parse(raw).work === slug) return fail(`Masih dipakai proyek "${project}". Lepaskan dulu di form proyek itu.`);
    }
  }
  const files: string[] = [];
  for (const file of entryFiles(kind, slug).all) if ((await readContent(file)) !== null) files.push(file);
  files.push(...(await listFiles(`public/images/${kind}/${slug}`)));
  await saveContent(files.map((path) => ({ path, data: null })), `Hapus ${schema[kind].label} "${slug}" dari dashboard`, baseOf(kind, slug, form));
  return Response.json({ ok: true });
}

async function save(kind: Kind, current: string, form: FormData) {
  const spec = schema[kind];
  const text = (key: string) => String(form.get(key) ?? '').replace(/\r\n/g, '\n');
  const line = (key: string) => text(key).trim();

  const slug = current || slugify(line(spec.slugField));
  if (!slug) return fail('Judul wajib diisi dengan huruf atau angka.');
  const entry = entryFiles(kind, slug);
  const oldRaw = await readContent(entry.json);
  if (!current && oldRaw !== null) return fail('Sudah ada entri dengan judul itu. Pakai judul lain.');
  if (current && oldRaw === null) return fail('Entri ini sudah tidak ada. Muat ulang halaman.');
  const old: Record<string, unknown> = oldRaw ? JSON.parse(oldRaw) : {};

  const changes: Change[] = [];
  const folder = `/images/${kind}/${slug}`;
  let uploaded = 0;
  // unggahan baru → file di folder entri; mengembalikan alamat publiknya
  const upload = async (value: FormDataEntryValue | null, name: string) => {
    if (!(value instanceof File) || !value.size) return null;
    if ((uploaded += value.size) > MAX_UPLOAD) throw new SaveError('Total gambar sekali simpan maksimal 4 MB.');
    const { data, ext } = await readImage(value);
    const url = `${folder}/${name}.${ext}`;
    changes.push({ path: `public${url}`, data });
    return url;
  };
  // gambar lama hanya boleh dipertahankan, tidak boleh diganti alamat sembarang
  const oldMedia = (old.media ?? []) as Media[];
  const known = new Set([old.cover, ...oldMedia.map((m) => m.image)].filter(Boolean) as string[]);
  const keep = (v: string) => (known.has(v) ? v : null);

  const next: Record<string, unknown> = {};
  const bodies: Record<string, string> = {};
  const stamp = Date.now().toString(36);
  for (const f of spec.fields) {
    let value: unknown;
    if (f.type === 'bi') value = { en: text(`${f.name}.en`), id: text(`${f.name}.id`) };
    else if (f.type === 'check') value = form.get(f.name) === 'on';
    else if (f.type === 'number') {
      value = line(f.name) === '' ? null : Number(line(f.name));
      if (value !== null && !Number.isInteger(value)) return fail(`${f.label} harus angka bulat.`);
    } else if (f.type === 'date') value = line(f.name) || null;
    else if (f.type === 'url') {
      value = line(f.name) || null;
      if (value && !isUrl(value as string)) return fail(`${f.label} harus diawali http:// atau https://`);
    } else if (f.type === 'tags') value = line(f.name).split(',').map((t) => t.trim()).filter(Boolean);
    else if (f.type === 'select') {
      value = line(f.name);
      if (!f.options!.some(([v]) => v === value)) return fail(`${f.label} tidak sah.`);
    } else if (f.type === 'work') {
      value = line(f.name) || null;
      if (value && (!isSlug(value as string) || (await readContent(entryFiles('experience', value as string).json)) === null)) return fail('Pengalaman yang dipilih tidak ada.');
    } else if (f.type === 'image') {
      value = (await upload(form.get(`${f.name}.file`), f.name)) ?? keep(line(f.name));
    } else if (f.type === 'media') {
      const rows: Media[] = JSON.parse(text(f.name) || '[]');
      const media = [];
      for (const [i, row] of rows.entries()) {
        const title = String(row.title ?? '').trim();
        const url = String(row.url ?? '').trim() || null;
        const image = (await upload(form.get(`media.file.${row.key}`), `media-${stamp}-${i}`)) ?? keep(String(row.image ?? ''));
        if (!title) return fail(`Media nomor ${i + 1} belum punya judul.`);
        if (url && !isUrl(url)) return fail(`Link media nomor ${i + 1} harus diawali http:// atau https://`);
        media.push({ title, image, url });
      }
      value = media;
    } else if (f.type === 'doc') {
      for (const lang of ['en', 'id'] as const) {
        let body = text(`${f.name}.${lang}`);
        if (body.includes('{%')) return fail('Tanda {% tidak boleh dipakai di isi tulisan.');
        for (const [n, key] of [...new Set([...body.matchAll(/\(upload:([a-z0-9]+)\)/g)].map((m) => m[1]))].entries()) {
          const url = await upload(form.get(`upload.${key}`), `gambar-${stamp}-${lang}${n}`);
          if (!url) return fail('Ada gambar di isi tulisan yang belum terunggah. Hapus barisnya lalu tambahkan lagi.');
          body = body.replaceAll(`(upload:${key})`, `(${url})`);
        }
        bodies[lang] = body && !body.endsWith('\n') ? `${body}\n` : body;
      }
      continue;
    } else value = line(f.name);

    if (f.required && !value) return fail(`${f.label} wajib diisi.`);
    // isian kosong yang memang belum ada di file tidak perlu ditambahkan
    const empty = value === null || value === '' || (Array.isArray(value) && !value.length) || (f.type === 'bi' && !Object.values(value as object).join(''));
    if (current && empty && !(f.name in old)) continue;
    if (current && f.type === 'select' && !(f.name in old) && value === f.initial) continue;
    if (current && f.name === spec.slugField && !(f.name in old) && value === fromSlug(slug)) continue;
    next[f.name] = value;
  }

  // urutan kunci mengikuti file lama supaya selisih commit hanya yang berubah
  const ordered = Object.fromEntries([...Object.keys(old).filter((k) => k in next || !spec.fields.some((f) => f.name === k)), ...Object.keys(next)].map((k) => [k, k in next ? next[k] : old[k]]));
  const json = JSON.stringify(ordered, null, 2) + (oldRaw === null || oldRaw.endsWith('\n') ? '\n' : '');
  changes.push({ path: entry.json, data: Buffer.from(json) });
  if (entry.docs) for (const lang of ['en', 'id'] as const) changes.push({ path: entry.docs[lang], data: Buffer.from(bodies[lang] ?? '') });

  // buang gambar di folder entri yang tidak lagi dipakai
  const used = json + Object.values(bodies).join('');
  for (const file of await listFiles(`public${folder}`)) {
    const url = file.slice('public'.length);
    const wasUsed = known.has(url) || (await usedInBody(entry, url));
    if (wasUsed && !used.includes(url) && !changes.some((c) => c.path === file)) changes.push({ path: file, data: null });
  }

  await saveContent(changes, `${current ? 'Ubah' : 'Tambah'} ${spec.label} "${slug}" dari dashboard`, baseOf(kind, slug, form));
  return Response.json({ ok: true });
}

async function usedInBody(entry: ReturnType<typeof entryFiles>, url: string) {
  if (!entry.docs) return false;
  return ((await readContent(entry.docs.en)) ?? '').includes(url) || ((await readContent(entry.docs.id)) ?? '').includes(url);
}
