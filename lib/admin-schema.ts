/* Isian form di /admin. Urutan dan nama harus sama dengan schema di keystatic.config.tsx. */
export type Field = {
  name: string;
  label: string;
  type: 'text' | 'url' | 'date' | 'number' | 'check' | 'select' | 'tags' | 'bi' | 'image' | 'media' | 'work' | 'doc';
  rows?: number;
  options?: [string, string][];
  required?: boolean;
  initial?: string | number | boolean;
};
export type Kind = 'posts' | 'projects' | 'experience' | 'skills';

const groups: [string, string][] = [['developer', 'Developer'], ['video', 'Video']];

export const schema: Record<Kind, { label: string; menu: string; slugField: string; folder: boolean; fields: Field[] }> = {
  posts: {
    label: 'artikel', menu: 'Blog', slugField: 'title', folder: true,
    fields: [
      { name: 'title', label: 'Judul (internal, jadi alamat URL saat dibuat)', type: 'text', required: true },
      { name: 'heading', label: 'Judul tampil', type: 'bi' },
      { name: 'excerpt', label: 'Ringkasan singkat', type: 'bi', rows: 3 },
      { name: 'date', label: 'Tanggal terbit', type: 'date' },
      { name: 'published', label: 'Terbitkan', type: 'check' },
      { name: 'cover', label: 'Gambar sampul', type: 'image' },
      { name: 'category', label: 'Kategori (mis. Web, Video)', type: 'text' },
      { name: 'readTime', label: 'Menit baca', type: 'number', initial: 5 },
      { name: 'body', label: 'Isi artikel', type: 'doc' },
    ],
  },
  projects: {
    label: 'proyek', menu: 'Proyek', slugField: 'title', folder: true,
    fields: [
      { name: 'title', label: 'Judul (internal, jadi alamat URL saat dibuat)', type: 'text', required: true },
      { name: 'category', label: 'Kategori', type: 'select', options: groups, initial: 'developer' },
      { name: 'name', label: 'Nama proyek', type: 'bi' },
      { name: 'summary', label: 'Ringkasan', type: 'bi', rows: 3 },
      { name: 'cover', label: 'Gambar / thumbnail', type: 'image' },
      { name: 'url', label: 'Link (demo / repo / video)', type: 'url' },
      { name: 'tags', label: 'Tag / teknologi (pisahkan dengan koma)', type: 'tags' },
      { name: 'featured', label: 'Tampilkan di beranda', type: 'check' },
      { name: 'client', label: 'Klien / tempat', type: 'text' },
      { name: 'period', label: 'Periode (mis. 2024–sekarang)', type: 'text' },
      { name: 'date', label: 'Tanggal (untuk urutan)', type: 'date' },
      { name: 'body', label: 'Studi kasus', type: 'doc' },
      { name: 'work', label: 'Ambil dari pengalaman (opsional)', type: 'work' },
      { name: 'workShows', label: 'Yang ditampilkan dari pengalaman itu', type: 'select', options: [['role', 'Peran & pekerjaan'], ['media', 'Semua media']], initial: 'role' },
    ],
  },
  experience: {
    label: 'pengalaman', menu: 'Pengalaman', slugField: 'title', folder: false,
    fields: [
      { name: 'title', label: 'Judul (internal)', type: 'text', required: true },
      { name: 'period', label: 'Periode (mis. Jan 2025–sekarang)', type: 'text' },
      { name: 'order', label: 'Urutan (kecil = paling atas)', type: 'number', initial: 1 },
      { name: 'company', label: 'Perusahaan / klien', type: 'text' },
      { name: 'role', label: 'Peran', type: 'bi' },
      { name: 'summary', label: 'Ringkasan', type: 'bi', rows: 3 },
      { name: 'type', label: 'Jenis pekerjaan', type: 'text' },
      { name: 'location', label: 'Lokasi', type: 'text' },
      { name: 'description', label: 'Deskripsi lengkap', type: 'bi', rows: 9 },
      { name: 'media', label: 'Media', type: 'media' },
    ],
  },
  skills: {
    label: 'skill', menu: 'Skills', slugField: 'name', folder: false,
    fields: [
      { name: 'name', label: 'Nama skill', type: 'text', required: true },
      { name: 'group', label: 'Kelompok', type: 'select', options: groups, initial: 'developer' },
    ],
  },
};

export const isKind = (v: string): v is Kind => Object.hasOwn(schema, v);
export const isSlug = (v: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v);
/** Judul untuk entri lama yang hanya punya nama file. */
export const fromSlug = (slug: string) => slug.replace(/(^|-)(\w)/g, (_, dash, c) => (dash ? ' ' : '') + c.toUpperCase());
export const slugify = (v: string) => v.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

/** File teks yang membentuk satu entri. */
export function entryFiles(kind: Kind, slug: string) {
  const { folder } = schema[kind];
  const json = folder ? `content/${kind}/${slug}/index.json` : `content/${kind}/${slug}.json`;
  const docs = folder ? { en: `content/${kind}/${slug}/body/en.mdoc`, id: `content/${kind}/${slug}/body/id.mdoc` } : null;
  return { json, docs, all: docs ? [json, docs.en, docs.id] : [json] };
}
