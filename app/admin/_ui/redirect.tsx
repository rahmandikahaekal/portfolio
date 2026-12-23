'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Keystatic hanya dipakai untuk form. Beranda dan daftar koleksinya dialihkan ke /admin. */
export default function AdminRedirect() {
  const path = usePathname();
  useEffect(() => {
    document.body.dataset.path = path; // dipakai dashboard.css untuk mengatur form per halaman
    const hit = path.match(/^\/keystatic(?:\/branch\/[^/]+)?(?:\/collection\/(posts|projects|experience|skills))?\/?$/);
    if (hit) location.replace(hit[1] ? `/admin/${hit[1]}` : '/admin');
  }, [path]);
  return null;
}
