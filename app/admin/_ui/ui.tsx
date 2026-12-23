/* Halaman Blog dan Proyek di /admin: daftar dan detail. Tambah dan edit lewat form Keystatic. */
/* eslint-disable @next/next/no-img-element, @next/next/no-html-link-for-pages */
import Markdoc, { type Node } from '@markdoc/markdoc';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { reader } from '../../../lib/reader';

// Di mode GitHub, Keystatic menampilkan "Not found" kalau alamatnya tanpa branch.
const keystatic = `/keystatic${process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github' ? '/branch/main' : ''}`;
export const form = (kind: string) => `${keystatic}/collection/${kind}`;
const menu: [string, [string, string][]][] = [
  ['Konten', [['Blog', '/admin/posts'], ['Proyek', '/admin/projects']]],
  ['Profil', [['Profil', '/admin/profile'], ['Pengalaman', '/admin/experience'], ['Skills', '/admin/skills']]],
];
const day = (d: string | null) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const button = 'inline-flex items-center rounded-xl px-3.5 py-2 text-[13px] font-semibold';
export const primary = `${button} bg-gradient-to-r from-[#4f46e5] to-[#6d5ef8] text-white`;
export const outline = `${button} border border-[#d9def0] bg-white text-[#4f46e5] hover:bg-[#eef1ff]`;

export function Shell({ active = 'Blog', title, actions, children }: { active?: string; title: string; actions: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-screen text-sm text-[#2b2f42]">
      <aside className="hidden w-64 shrink-0 border-r border-[#e6e9f4] bg-white px-2 py-4 md:block">
        <p className="flex items-center gap-2 px-3 font-medium">
          <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-gradient-to-br from-[#4f46e5] to-[#06b6d4] text-[11px] font-extrabold text-white">RH</span>
          Portfolio Dashboard
        </p>
        <nav className="mt-6">
          <a href="/admin" aria-current={active === 'Dashboard' ? 'page' : undefined} className={`block rounded-[10px] px-4 py-2 ${active === 'Dashboard' ? 'bg-gradient-to-r from-[#4f46e5] to-[#6d5ef8] text-white' : 'hover:bg-[#eef1ff]'}`}>Dashboard</a>
          {menu.map(([group, items]) => (
            <div key={group} className="mt-4">
              <p className="px-4 py-1 text-xs font-medium uppercase text-[#71758a]">{group}</p>
              {items.map(([label, path]) => (
                <a key={path} href={path} aria-current={label === active ? 'page' : undefined} className={`block rounded-[10px] px-4 py-2 ${label === active ? 'bg-gradient-to-r from-[#4f46e5] to-[#6d5ef8] text-white' : 'hover:bg-[#eef1ff]'}`}>{label}</a>
              ))}
            </div>
          ))}
        </nav>
        <form method="post" action="/admin/logout" className="mt-6 border-t border-[#e6e9f4] pt-3">
          <button type="submit" className="w-full rounded-[10px] px-4 py-2 text-left text-[#b91c1c] hover:bg-[#fef2f2]">Keluar</button>
        </form>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-[#e6e9f4] bg-white px-5 py-3 md:px-8">
          <h1 className="text-lg font-bold">{title}</h1>
          <div className="flex gap-2">{actions}</div>
        </header>
        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}

const Status = ({ on, yes = 'Terbit', no = 'Draf' }: { on: boolean; yes?: string; no?: string }) => (
  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${on ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fef3c7] text-[#b45309]'}`}>{on ? yes : no}</span>
);
const Cover = ({ src, className }: { src: string | null; className: string }) =>
  src ? <img src={src} alt="" className={`${className} object-cover`} /> : <span className={`${className} grid place-items-center bg-[#eef1ff] text-[11px] text-[#8b90a8]`}>Tanpa gambar</span>;

export const Tags = ({ tags }: { tags: readonly string[] }) => (
  <span className="flex flex-wrap gap-1">{tags.map((t) => <span key={t} className="rounded-md bg-[#eef1ff] px-2 py-0.5 text-xs text-[#4f46e5]">{t}</span>)}</span>
);

export async function PostList() {
  const posts = (await reader.collections.posts.all()).sort((a, b) => (b.entry.date ?? '').localeCompare(a.entry.date ?? ''));
  const published = posts.filter((p) => p.entry.published).length;
  const root = '/admin/posts';
  return (
    <Shell title="Blog" actions={<a href={`${form(root.slice(7))}/create`} className={primary}>+ Tulis artikel</a>}>
      <div className="grid gap-4 sm:grid-cols-3">
        {[['Total artikel', posts.length, '#4f46e5'], ['Terbit', published, '#15803d'], ['Draf', posts.length - published, '#b45309']].map(([label, n, color]) => (
          <div key={label} className="rounded-2xl border border-[#e6e9f4] bg-white p-4">
            <p className="text-xs text-[#71758a]">{label}</p>
            <p className="text-3xl font-bold" style={{ color: color as string }}>{n}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-[#e6e9f4] bg-white">
        <table className="w-full min-w-[46rem] text-left">
          <thead className="bg-[#eef1ff] text-xs uppercase text-[#5b6079]">
            <tr>{['Gambar sampul', 'Judul artikel', 'Tanggal terbit', 'Kategori', 'Status', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {posts.map(({ slug, entry }) => (
              <tr key={slug} className="border-t border-[#eef0f7] hover:bg-[#f8f9ff]">
                <td className="px-4 py-3"><Cover src={entry.cover} className="h-14 w-24 rounded-lg" /></td>
                <td className="px-4 py-3 font-semibold">{entry.heading.id || entry.heading.en || slug}</td>
                <td className="whitespace-nowrap px-4 py-3">{day(entry.date)}</td>
                <td className="px-4 py-3">{entry.category || '—'}</td>
                <td className="px-4 py-3"><Status on={entry.published} /></td>
                <td className="px-4 py-3 text-right"><a href={`${root}/${slug}`} className={`${outline} whitespace-nowrap`}>Lihat detail</a></td>
              </tr>
            ))}
            {!posts.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-[#71758a]">Belum ada artikel.</td></tr>}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}

export async function PostDetail({ slug }: { slug: string }) {
  const post = await reader.collections.posts.read(slug, { resolveLinkedFiles: true });
  if (!post) notFound();
  const root = '/admin/posts';
  const html = (node: Node) => Markdoc.renderers.html(Markdoc.transform(node));
  return (
    <Shell
      title="Detail artikel"
      actions={<><a href={root} className={outline}>← Kembali</a><a href={`${form(root.slice(7))}/item/${slug}`} className={primary}>✎ Edit</a></>}
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#e6e9f4] bg-white p-6">
        <Cover src={post.cover} className="aspect-[16/7] w-full rounded-xl" />
        <p className="mt-5 flex flex-wrap items-center gap-2 text-xs text-[#71758a]"><Status on={post.published} />{day(post.date)} · {post.category || 'Tanpa kategori'} · {post.readTime ?? 0} menit baca</p>
        {(['id', 'en'] as const).map((lang) => (
          <section key={lang} className="mt-6 border-t border-[#eef0f7] pt-4">
            <p className="text-xs font-bold uppercase text-[#4f46e5]">{lang === 'id' ? 'Indonesia' : 'English'}</p>
            <h2 className="mt-1 text-2xl font-bold">{post.heading[lang] || '—'}</h2>
            <p className="mt-1 text-[#71758a]">{post.excerpt[lang]}</p>
            <div className="prose-md" dangerouslySetInnerHTML={{ __html: html((post.body[lang] as unknown as { node: Node }).node) }} />
          </section>
        ))}
      </div>
    </Shell>
  );
}

export async function ProjectList() {
  const projects = (await reader.collections.projects.all()).sort((a, b) => (b.entry.date ?? '').localeCompare(a.entry.date ?? ''));
  const featured = projects.filter((p) => p.entry.featured).length;
  const live = projects.filter((p) => p.entry.url).length;
  const root = '/admin/projects';
  return (
    <Shell active="Proyek" title="Proyek" actions={<a href={`${form(root.slice(7))}/create`} className={primary}>+ Tambah proyek</a>}>
      <div className="grid gap-4 sm:grid-cols-3">
        {[['Total proyek', projects.length, '#4f46e5'], ['Tampil di beranda', featured, '#15803d'], ['Punya link publik', live, '#0284c7']].map(([label, n, color]) => (
          <div key={label} className="rounded-2xl border border-[#e6e9f4] bg-white p-4">
            <p className="text-xs text-[#71758a]">{label}</p>
            <p className="text-3xl font-bold" style={{ color: color as string }}>{n}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 overflow-x-auto rounded-2xl border border-[#e6e9f4] bg-white">
        <table className="w-full min-w-[52rem] text-left">
          <thead className="bg-[#eef1ff] text-xs uppercase text-[#5b6079]">
            <tr>{['Gambar', 'Nama proyek', 'Klien', 'Periode', 'Teknologi', 'Beranda', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {projects.map(({ slug, entry }) => (
              <tr key={slug} className="border-t border-[#eef0f7] hover:bg-[#f8f9ff]">
                <td className="px-4 py-3"><Cover src={entry.cover} className="h-14 w-24 rounded-lg" /></td>
                <td className="px-4 py-3 font-semibold">{entry.name.id || entry.name.en || slug}</td>
                <td className="px-4 py-3">{entry.client || '—'}</td>
                <td className="whitespace-nowrap px-4 py-3">{entry.period || '—'}</td>
                <td className="px-4 py-3"><Tags tags={entry.tags} /></td>
                <td className="px-4 py-3"><Status on={entry.featured} yes="Tampil" no="Tidak" /></td>
                <td className="px-4 py-3 text-right"><a href={`${root}/${slug}`} className={`${outline} whitespace-nowrap`}>Lihat detail</a></td>
              </tr>
            ))}
            {!projects.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-[#71758a]">Belum ada proyek.</td></tr>}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}

export async function ProjectDetail({ slug }: { slug: string }) {
  const project = await reader.collections.projects.read(slug, { resolveLinkedFiles: true });
  if (!project) notFound();
  const job = project.work ? await reader.collections.experience.read(project.work) : null;
  const root = '/admin/projects';
  const html = (node: Node) => Markdoc.renderers.html(Markdoc.transform(node));
  return (
    <Shell
      active="Proyek"
      title="Detail proyek"
      actions={<><a href={root} className={outline}>← Kembali</a><a href={`${form(root.slice(7))}/item/${slug}`} className={primary}>✎ Edit</a></>}
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#e6e9f4] bg-white p-6">
        <Cover src={project.cover} className="w-full rounded-xl" />
        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          {[['Klien', project.client], ['Periode', project.period], ['Kategori', project.category === 'video' ? 'Video' : 'Developer']].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-[#f4f6fc] p-3"><dt className="text-xs text-[#71758a]">{k}</dt><dd className="font-semibold">{v || '—'}</dd></div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap items-center gap-2"><Status on={project.featured} yes="Tampil di beranda" no="Tidak di beranda" /><Tags tags={project.tags} /></div>
        {project.url && <p className="mt-3"><a href={project.url} target="_blank" rel="noopener noreferrer" className="text-[#4f46e5] underline">{project.url} ↗</a></p>}
        {job && <p className="mt-3 text-[#71758a]">{project.workShows === 'media' ? 'Galeri' : 'Peran dan pekerjaan'} diambil dari pengalaman: <a href={`/admin/experience/${project.work}`} className="text-[#4f46e5] underline">{job.role.id || project.work}</a></p>}
        {(['id', 'en'] as const).map((lang) => (
          <section key={lang} className="mt-6 border-t border-[#eef0f7] pt-4">
            <p className="text-xs font-bold uppercase text-[#4f46e5]">{lang === 'id' ? 'Indonesia' : 'English'}</p>
            <h2 className="mt-1 text-2xl font-bold">{project.name[lang] || '—'}</h2>
            <p className="mt-1 text-[#71758a]">{project.summary[lang]}</p>
            <div className="prose-md" dangerouslySetInnerHTML={{ __html: html((project.body[lang] as unknown as { node: Node }).node) }} />
          </section>
        ))}
      </div>
    </Shell>
  );
}

export async function ProfileDetail({ saved = false }: { saved?: boolean }) {
  const profile = await reader.singletons.profile.read();
  if (!profile) notFound();
  const text = [['Peran / Jabatan', profile.role], ['Tagline', profile.tagline], ['Tentang saya', profile.about], ['Badge status', profile.badge]] as const;
  return (
    <Shell active="Profil" title="Profil" actions={<a href="/admin/profile/edit" className={primary}>✎ Edit</a>}>
      {saved && <p role="status" className="mx-auto mb-4 max-w-3xl rounded-xl bg-[#dcfce7] px-4 py-3 text-[#15803d]">{process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github' ? 'Tersimpan. Halaman ini dan situs ikut berubah setelah Netlify selesai build (sekitar 1–2 menit).' : 'Tersimpan.'}</p>}
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#e6e9f4] bg-white p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Cover src={profile.photo} className="h-24 w-24 rounded-2xl" />
          <div>
            <h2 className="text-2xl font-bold">{profile.name || '—'}</h2>
            <p className="text-[#71758a]">{profile.location || '—'}</p>
            <p className="mt-2"><Status on={profile.showBadge} yes="Badge tampil" no="Badge disembunyikan" /></p>
          </div>
        </div>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          {[['Email', profile.email], ['Link CV / Resume', profile.resumeUrl]].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-[#f4f6fc] p-3"><dt className="text-xs text-[#71758a]">{k}</dt><dd className="break-all font-semibold">{v || '—'}</dd></div>
          ))}
        </dl>
        <ul className="mt-4 space-y-1">
          {profile.socials.map((s) => (
            <li key={s.label}><span className="font-semibold">{s.label}</span>: {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-all text-[#4f46e5] underline">{s.url}</a> : '—'}</li>
          ))}
        </ul>
        {(['id', 'en'] as const).map((lang) => (
          <section key={lang} className="mt-6 border-t border-[#eef0f7] pt-4">
            <p className="text-xs font-bold uppercase text-[#4f46e5]">{lang === 'id' ? 'Indonesia' : 'English'}</p>
            <dl className="mt-2 space-y-3">
              {text.map(([label, value]) => (
                <div key={label}><dt className="text-xs text-[#71758a]">{label}</dt><dd>{value[lang] || '—'}</dd></div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Shell>
  );
}
