# Portfolio — Developer & Video

Next.js 16 + Tailwind 4 + Keystatic. Dua bahasa (English default, Bahasa Indonesia) dengan dropdown pemilih bahasa.

## Menjalankan lokal
```bash
npm install
npm run dev        # situs: http://localhost:3000  | dashboard: http://localhost:3000/admin
```
Mode lokal: dashboard menyimpan perubahan langsung ke folder `content/`. Lalu `git commit` + `git push`.

## Mengelola konten (dashboard `/keystatic`)
- **Profil** — nama, peran, tagline, tentang, foto, email, sosial media (EN + ID)
- **Skills** — kelompok Developer / Video
- **Proyek** — kategori Developer / Video, gambar, link, tag; centang "Tampilkan di beranda"
- **Blog** — tiap artikel punya isi EN dan ID; centang "Terbitkan" agar tampil. Jika terjemahan ID kosong, halaman ID menampilkan versi English.

## Deploy
Situs di-host di Netlify (project `rahmandika-portfolio`) dan terhubung ke branch `main`: setiap push, termasuk commit dari dashboard `/keystatic`, otomatis membangun dan men-deploy ulang.

## Password dashboard
`/admin` dan `/keystatic` dikunci dengan env var `ADMIN_PASSWORD` (lokal: di `.env`, produksi: Netlify → Environment variables). Tanpa variabel itu dashboard terkunci. Pakai password yang panjang dan unik.

Semua konten bisa ditambah, diubah, dan dihapus langsung di `/admin` (tanpa login GitHub). Di produksi butuh env var `GITHUB_CONTENT_TOKEN`: fine-grained token khusus repo ini dengan izin *Contents: Read and write*.

## Dashboard di produksi (edit dari browser, tanpa laptop)
1. Deploy ke Vercel (import repo ini).
2. Set env var `NEXT_PUBLIC_KEYSTATIC_STORAGE=github`.
3. Jalankan lokal sekali dengan env var itu, buka `/keystatic`, lalu ikuti wizard pembuatan GitHub App. Salin env var yang dihasilkan (`KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`) ke Vercel.
4. Buka `https://domain-anda/keystatic`, login dengan GitHub. Tiap "Save" membuat commit ke repo, Vercel otomatis build ulang.

Hanya akun GitHub dengan akses tulis ke repo yang bisa menyimpan perubahan.

## Tampilan desktop
- `os/` — menu bar, dock, jendela, widget, dan aplikasi; konten dari Keystatic lewat `lib/site-data.ts`.
- Kota widget cuaca, jam, jadwal sholat, dan kalender: `lib/site-data.ts`. Jadwal sholat dari API Aladhan (metode Kementerian Agama RI).
- Live wallpaper YouTube bawaan: `os/youtube.tsx`. Pengunjung juga bisa menempel link sendiri di System Settings → Wallpaper.
- Playlist YouTube bawaan: `defaultPlaylist` di `os/youtube.tsx`. Pengunjung juga bisa menempel link sendiri lewat tombol daftar di widget musik.
- Lagu: file di `public/audio/`, daftarnya di `os/player.tsx`.

## Hak cipta
© 2026 Rahmandika Haekal. All rights reserved. Lihat `LICENSE`. Library pihak ketiga tetap mengikuti lisensinya masing-masing.
