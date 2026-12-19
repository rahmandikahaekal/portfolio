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
  doc: (label: string) =>
    fields.object(
      {
        en: fields.markdoc({ label: 'English' }),
        id: fields.markdoc({ label: 'Indonesia' }),
      },
      { label }
    ),
};

const isGithub = process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github';

export default config({
  storage: isGithub
    ? { kind: 'github', repo: { owner: 'rahmandikahaekal', name: 'portfolio' } }
    : { kind: 'local' },
  ui: { brand: { name: 'Portfolio Dashboard' } },

  singletons: {
    profile: singleton({
      label: 'Profil',
      path: 'content/profile',
      format: { data: 'json' },
      schema: {
        name: fields.text({ label: 'Nama' }),
        role: bi.text('Peran / Jabatan'),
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
        level: fields.integer({
          label: 'Level (1–5)',
          defaultValue: 3,
          validation: { min: 1, max: 5 },
        }),
      },
    }),

    projects: collection({
      label: 'Proyek',
      slugField: 'title',
      path: 'content/projects/*',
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
        date: fields.date({ label: 'Tanggal' }),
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
        body: bi.doc('Isi artikel'),
      },
    }),
  },
});
