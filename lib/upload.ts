/* Penjaga bersama untuk route simpan di /admin. */
import { cookies } from 'next/headers';
import { COOKIE, validSession } from './admin-auth';
import { SaveError } from './content-store';

export const fail = (error: string, status = 400) => Response.json({ error }, { status });
export const isUrl = (v: string) => /^https?:\/\/\S+$/.test(v);

/** Balasan penolakan, atau null kalau permintaan boleh diproses. */
export async function refuse(req: Request) {
  if (!(await validSession((await cookies()).get(COOKIE)?.value))) return fail('Sesi habis. Login lagi di tab lain, lalu klik Simpan.', 401);
  const origin = req.headers.get('origin');
  if (!origin || new URL(origin).host !== (req.headers.get('x-forwarded-host') ?? req.headers.get('host'))) return fail('Permintaan ditolak.', 403);
  return null;
}

/** Jenis gambar ditentukan dari isi file, bukan dari namanya. */
export async function readImage(file: File) {
  const data = Buffer.from(await file.arrayBuffer());
  const ext = data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'jpg'
    : data.subarray(0, 4).toString('hex') === '89504e47' ? 'png'
    : data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP' ? 'webp'
    : null;
  if (!ext) throw new SaveError('Gambar harus JPG, PNG, atau WebP.');
  return { data, ext };
}
