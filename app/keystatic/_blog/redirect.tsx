'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Keystatic pindah halaman tanpa memanggil server, jadi daftar koleksi dimuat ulang agar halaman kita yang tampil. */
export default function BlogRedirect() {
  const path = usePathname();
  useEffect(() => {
    document.body.dataset.path = path; // dipakai dashboard.css untuk mengatur form per halaman
    if (/^\/keystatic(\/branch\/[^/]+)?\/collection\/(posts|projects|experience|skills)\/?$/.test(path) && !document.querySelector('[data-blog]')) location.reload();
  }, [path]);
  return null;
}
