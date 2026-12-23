import { cookies } from 'next/headers';
import { COOKIE, validSession } from '../../../../lib/admin-auth';
import { readContent, saveContent, SaveError } from '../../../../lib/content-store';

const FILE = 'content/profile.json';
const fail = (error: string, status = 400) => Response.json({ error }, { status });
const isUrl = (v: string) => /^https?:\/\/\S+$/.test(v);

// jenis gambar ditentukan dari isi file, bukan dari namanya
function extension(b: Buffer) {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (b.subarray(0, 4).toString('hex') === '89504e47') return 'png';
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'webp';
}

export async function POST(req: Request) {
  if (!(await validSession((await cookies()).get(COOKIE)?.value))) return fail('Sesi habis. Login lagi di tab lain, lalu klik Simpan.', 401);
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  const origin = req.headers.get('origin');
  if (!origin || new URL(origin).host !== host) return fail('Permintaan ditolak.', 403);

  const form = await req.formData();
  const get = (key: string) => String(form.get(key) ?? '').replace(/\r\n/g, '\n').trim();
  const both = (key: string) => ({ en: get(`${key}.en`), id: get(`${key}.id`) });
  try {
    const old = JSON.parse(await readContent(FILE));
    const labels = form.getAll('social.label').map(String);
    const urls = form.getAll('social.url').map(String);
    const socials = labels.map((label, i) => ({ label: label.trim(), url: (urls[i] ?? '').trim() })).filter((s) => s.label || s.url);
    const next = {
      ...old,
      name: get('name'),
      role: both('role'),
      tagline: both('tagline'),
      about: both('about'),
      location: get('location'),
      showBadge: form.get('showBadge') === 'on',
      badge: both('badge'),
      email: get('email'),
      resumeUrl: get('resumeUrl') || null,
      socials,
    };
    if (!next.name) return fail('Nama wajib diisi.');
    if (next.resumeUrl && !isUrl(next.resumeUrl)) return fail('Link CV harus diawali http:// atau https://');
    if (socials.some((s) => !s.label || !isUrl(s.url))) return fail('Setiap sosial media butuh nama dan URL yang diawali http:// atau https://');

    const files: { path: string; data: Buffer | null }[] = [];
    const photo = form.get('photo');
    if (photo instanceof File && photo.size) {
      if (photo.size > 4 * 1024 * 1024) return fail('Foto maksimal 4 MB.');
      const data = Buffer.from(await photo.arrayBuffer());
      const ext = extension(data);
      if (!ext) return fail('Foto harus JPG, PNG, atau WebP.');
      next.photo = `/images/profile/photo.${ext}`;
      files.push({ path: `public${next.photo}`, data });
      if (old.photo && old.photo !== next.photo && /^\/images\/profile\/photo\.\w+$/.test(old.photo)) files.push({ path: `public${old.photo}`, data: null });
    }
    files.push({ path: FILE, data: Buffer.from(JSON.stringify(next, null, 2) + '\n') });
    await saveContent(files, 'Ubah profil dari dashboard', { path: FILE, hash: get('base') });
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof SaveError) return fail(error.message, 502);
    console.error(error);
    return fail('Gagal menyimpan. Coba lagi.', 500);
  }
}
