import { config, fields, collection, singleton } from '@keystatic/core';

// Helper: setiap field teks punya dua versi (English & Indonesia)
const bi = {
  text: (label: string, opts: { multiline?: boolean } = {}) =>
    fields.object(
      {
        en: fields.text({ label: 'English', multiline: opts.multiline }),
        id: fields.text({ label: 'Indonesia', multiline: opts.multiline }),
      },
      { label }
    ),
  // images: folder gambar di dalam artikel/studi kasus (Keystatic menambahkan subfolder per entri)
  doc: (label: string, images: string) => {
    const options = { image: { directory: `public/images/${images}`, publicPath: `/images/${images}/` } };
    return fields.object(
      {
        en: fields.markdoc({ label: 'English', options }),
        id: fields.markdoc({ label: 'Indonesia', options }),
      },
      { label }
    );
  },
};

const isGithub = process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github';

export default config({
  storage: isGithub
    ? { kind: 'github', repo: { owner: 'rahmandikahaekal', name: 'portfolio' } }
    : { kind: 'local' },
  ui: {
    brand: {
      name: 'Portfolio Dashboard',
      mark: () => (
        <span style={{ display: 'grid', placeItems: 'center', width: 28, height: 28, borderRadius: 9, background: 'linear-gradient(135deg,#4f46e5,#06b6d4)', color: '#fff', fontSize: 11, fontWeight: 800 }}>RH</span>
      ),
    },
    navigation: {
      Konten: ['posts', 'projects'],
      Profil: ['profile', 'experience', 'skills'],
    },
  },

  singletons: {
    profile: singleton({
      label: 'Profil',
      path: 'content/profile',
      format: { data: 'json' },
      schema: {
        name: fields.text({ label: 'Nama' }),
        role: bi.text('Peran / Jabatan (tampil berwarna di judul hero)'),
        location: fields.text({ label: 'Lokasi (mis. Jakarta)' }),
        badge: bi.text('Badge status (mis. Terbuka untuk freelance)'),
        showBadge: fields.checkbox({ label: 'Tampilkan badge status', defaultValue: true }),
        tagline: bi.text('Tagline (hero)', { multiline: true }),
        about: bi.text('Tentang saya', { multiline: true }),
        photo: fields.image({
          label: 'Foto profil',
          directory: 'public/images/profile',
          publicPath: '/images/profile/',
        }),
        email: fields.text({ label: 'Email' }),
        resumeUrl: fields.url({ label: 'Link CV / Resume (opsional)' }),
        socials: fields.array(
          fields.object({
            label: fields.text({ label: 'Nama (mis. GitHub, YouTube)' }),
            url: fields.url({ label: 'URL' }),
          }),
          { label: 'Sosial media', itemLabel: (p) => p.fields.label.value }
        ),
      },
    }),
  },

  collections: {
    skills: collection({
      label: 'Skills',
      slugField: 'name',
      path: 'content/skills/*',
      format: { data: 'json' },
      schema: {
        name: fields.slug({ name: { label: 'Nama skill' } }),
        group: fields.select({
          label: 'Kelompok',
          options: [
            { label: 'Developer', value: 'developer' },
            { label: 'Video', value: 'video' },
          ],
          defaultValue: 'developer',
        }),
      },
    }),

    projects: collection({
      label: 'Proyek',
      slugField: 'title',
      path: 'content/projects/*/',
      format: { data: 'json' },
      schema: {
        title: fields.slug({ name: { label: 'Judul (internal / slug)' } }),
        category: fields.select({
          label: 'Kategori',
          options: [
            { label: 'Developer', value: 'developer' },
            { label: 'Video', value: 'video' },
          ],
          defaultValue: 'developer',
        }),
        name: bi.text('Nama proyek'),
        summary: bi.text('Ringkasan', { multiline: true }),
        cover: fields.image({
          label: 'Gambar / thumbnail',
          directory: 'public/images/projects',
          publicPath: '/images/projects/',
        }),
        url: fields.url({ label: 'Link (demo / repo / video)' }),
        tags: fields.array(fields.text({ label: 'Tag' }), {
          label: 'Tag / teknologi',
          itemLabel: (p) => p.value,
        }),
        featured: fields.checkbox({ label: 'Tampilkan di beranda', defaultValue: false }),
        client: fields.text({ label: 'Klien / tempat (opsional)' }),
        period: fields.text({ label: 'Periode (mis. 2024–sekarang)' }),
        date: fields.date({ label: 'Tanggal (untuk urutan)' }),
        body: bi.doc('Studi kasus (masalah, yang dikerjakan, hasil)', 'projects'),
        work: fields.relationship({ label: 'Ambil dari pengalaman (opsional)', collection: 'experience' }),
        workShows: fields.select({
          label: 'Yang ditampilkan dari pengalaman itu',
          options: [
            { label: 'Peran & pekerjaan', value: 'role' },
            { label: 'Semua media', value: 'media' },
          ],
          defaultValue: 'role',
        }),
      },
    }),

    experience: collection({
      label: 'Pengalaman',
      slugField: 'title',
      path: 'content/experience/*',
      format: { data: 'json' },
      schema: {
        title: fields.slug({ name: { label: 'Judul (internal)' } }),
        period: fields.text({ label: 'Periode (mis. Jan 2025–sekarang)' }),
        order: fields.integer({ label: 'Urutan (kecil = paling atas)', defaultValue: 1 }),
        company: fields.text({ label: 'Perusahaan / klien' }),
        role: bi.text('Peran'),
        summary: bi.text('Ringkasan', { multiline: true }),
        type: fields.text({ label: 'Jenis pekerjaan (opsional)' }),
        location: fields.text({ label: 'Lokasi (opsional)' }),
        description: bi.text('Deskripsi lengkap', { multiline: true }),
        media: fields.array(
          fields.object({
            title: fields.text({ label: 'Judul' }),
            image: fields.image({ label: 'Gambar (opsional)', directory: 'public/images/experience', publicPath: '/images/experience/' }),
            url: fields.url({ label: 'Link (opsional)' }),
          }),
          { label: 'Media', itemLabel: (p) => p.fields.title.value }
        ),
      },
    }),

    posts: collection({
      label: 'Blog',
      slugField: 'title',
      path: 'content/posts/*/',
      format: { data: 'json' },
      schema: {
        title: fields.slug({ name: { label: 'Judul (internal / slug URL)' } }),
        heading: bi.text('Judul tampil'),
        excerpt: bi.text('Ringkasan singkat', { multiline: true }),
        date: fields.date({ label: 'Tanggal terbit' }),
        published: fields.checkbox({ label: 'Terbitkan', defaultValue: false }),
        cover: fields.image({
          label: 'Gambar sampul',
          directory: 'public/images/posts',
          publicPath: '/images/posts/',
        }),
        category: fields.text({ label: 'Kategori (mis. Web, Video)' }),
        readTime: fields.integer({ label: 'Menit baca', defaultValue: 5 }),
        body: bi.doc('Isi artikel', 'posts'),
      },
    }),
  },
});
