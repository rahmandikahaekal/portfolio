'use client';
import { useSearchParams } from 'next/navigation';

export function Saved({ delayed }: { delayed: boolean }) {
  const params = useSearchParams();
  const done = params.has('saved') ? 'Tersimpan.' : params.has('deleted') ? 'Terhapus.' : null;
  if (!done) return null;
  return <p role="status" className="mx-auto mb-4 max-w-4xl rounded-xl bg-[#dcfce7] px-4 py-3 text-[#15803d]">{done}{delayed && ' Daftar dan situs ikut berubah setelah Netlify selesai build (sekitar 1–2 menit).'}</p>;
}
