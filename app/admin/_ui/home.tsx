/* eslint-disable @next/next/no-html-link-for-pages */
import { reader } from '../../../lib/reader';
import { Shell } from './ui';

export async function Home() {
  const [posts, projects, experience, skills] = await Promise.all([reader.collections.posts.list(), reader.collections.projects.list(), reader.collections.experience.list(), reader.collections.skills.list()]);
  const groups: [string, [string, string, string, string, string][]][] = [
    ['Konten', [['Blog', `${posts.length} artikel`, '/admin/posts', '✎', '#e8590c'], ['Proyek', `${projects.length} proyek`, '/admin/projects', '▣', '#4f46e5']]],
    ['Profil', [['Profil', 'Data diri', '/keystatic/singleton/profile', '☺', '#0284c7'], ['Pengalaman', `${experience.length} posisi`, '/admin/experience', '◷', '#0d9488'], ['Skills', `${skills.length} skill`, '/admin/skills', '★', '#7c3aed']]],
  ];
  return (
    <Shell active="Dashboard" title="Dashboard" actions={<a href="/" className="rounded-xl border border-[#d9def0] px-3.5 py-2 text-[13px] font-semibold text-[#4f46e5]">Lihat situs ↗</a>}>
      {groups.map(([group, cards]) => (
        <section key={group} className="mb-7">
          <h2 className="text-xs font-bold uppercase text-[#71758a]">{group}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map(([label, note, href, icon, color]) => (
              <a key={label} href={href} className="flex items-center gap-4 rounded-2xl border border-[#e6e9f4] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                <span className="grid h-12 w-12 place-items-center rounded-2xl text-xl" style={{ color, background: `color-mix(in srgb, ${color} 13%, white)` }}>{icon}</span>
                <span><b className="block text-base">{label}</b><span className="text-[#71758a]">{note}</span></span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </Shell>
  );
}
