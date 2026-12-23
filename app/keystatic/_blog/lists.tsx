/* Halaman daftar Pengalaman dan Skills, serta detail Pengalaman. */
/* eslint-disable @next/next/no-img-element, @next/next/no-html-link-for-pages */
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { reader } from '../../../lib/reader';
import { base, outline, primary, Shell, Tags } from './ui';

export type Kind = 'experience' | 'skills';
const titles = { experience: 'Pengalaman', skills: 'Skills' };
const card = 'rounded-2xl border border-[#e6e9f4] bg-white';
const td = 'px-4 py-3';

function Table({ stats, head, children }: { stats: [string, number, string][]; head: string[]; children: ReactNode }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, n, color]) => <div key={label} className={`${card} p-4`}><p className="text-xs text-[#71758a]">{label}</p><p className="text-3xl font-bold" style={{ color }}>{n}</p></div>)}
      </div>
      <div className={`${card} mt-5 overflow-x-auto`}>
        <table className="w-full min-w-[40rem] text-left">
          <thead className="bg-[#eef1ff] text-xs uppercase text-[#5b6079]"><tr>{head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="[&>tr]:border-t [&>tr]:border-[#eef0f7] [&>tr:hover]:bg-[#f8f9ff]">{children}</tbody>
        </table>
      </div>
    </>
  );
}

const Action = ({ href, label = 'Lihat detail' }: { href: string; label?: string }) => <td className={`${td} text-right`}><a href={href} className={`${outline} whitespace-nowrap`}>{label}</a></td>;

export async function List({ kind, branch }: { kind: Kind; branch?: string }) {
  const root = `${base(branch)}/collection/${kind}`;
  let body: ReactNode;
  if (kind === 'experience') {
    const all = (await reader.collections.experience.all()).sort((a, b) => (a.entry.order ?? 0) - (b.entry.order ?? 0));
    body = (
      <Table stats={[['Total posisi', all.length, '#4f46e5'], ['Perusahaan', new Set(all.map((e) => e.entry.company)).size, '#0d9488'], ['Media', all.reduce((n, e) => n + e.entry.media.length, 0), '#0284c7']]} head={['Urutan', 'Peran', 'Perusahaan', 'Periode', 'Media', '']}>
        {all.map(({ slug, entry }) => (
          <tr key={slug}>
            <td className={td}><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#eef1ff] font-bold text-[#4f46e5]">{entry.order}</span></td>
            <td className={`${td} font-semibold`}>{entry.role.id || entry.role.en || slug}</td>
            <td className={td}>{entry.company || '—'}</td>
            <td className={`${td} whitespace-nowrap`}>{entry.period || '—'}</td>
            <td className={td}>{entry.media.length || '—'}</td>
            <Action href={`${root}/view/${slug}`} />
          </tr>
        ))}
      </Table>
    );
  } else {
    const all = (await reader.collections.skills.all()).sort((a, b) => a.entry.group.localeCompare(b.entry.group) || a.slug.localeCompare(b.slug));
    const dev = all.filter((s) => s.entry.group === 'developer').length;
    body = (
      <Table stats={[['Total skill', all.length, '#4f46e5'], ['Developer', dev, '#7c3aed'], ['Video', all.length - dev, '#db2777']]} head={['Nama skill', 'Kelompok', '']}>
        {all.map(({ slug, entry }) => (
          <tr key={slug}>
            <td className={`${td} font-semibold`}>{entry.name || slug.replace(/(^|-)(\w)/g, (_, d, c) => (d ? ' ' : '') + c.toUpperCase())}</td>
            <td className={td}><Tags tags={[entry.group === 'video' ? 'Video' : 'Developer']} /></td>
            <Action href={`${root}/item/${slug}`} label="✎ Edit" />
          </tr>
        ))}
      </Table>
    );
  }
  return <Shell branch={branch} active={titles[kind]} title={titles[kind]} actions={<a href={`${root}/create`} className={primary}>+ Tambah</a>}>{body}</Shell>;
}

const Text = ({ children }: { children: string }) => <p className="mt-2 whitespace-pre-line leading-6 text-[#4b5068]">{children}</p>;

export async function Detail({ kind, slug, branch }: { kind: 'experience'; slug: string; branch?: string }) {
  const root = `${base(branch)}/collection/${kind}`;
  const e = await reader.collections.experience.read(slug);
  if (!e) notFound();
  const body = (
      <>
        <h2 className="text-2xl font-bold">{e.role.id || e.role.en}</h2>
        <p className="text-[#4f46e5]">{e.company}</p>
        <p className="text-xs text-[#71758a]">{[e.period, e.type, e.location].filter(Boolean).join(' · ')}</p>
        {(['id', 'en'] as const).map((l) => (
          <section key={l} className="mt-6 border-t border-[#eef0f7] pt-4">
            <p className="text-xs font-bold uppercase text-[#4f46e5]">{l === 'id' ? 'Indonesia' : 'English'}</p>
            <Text>{e.description[l] || e.summary[l]}</Text>
          </section>
        ))}
        {e.media.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#eef0f7] pt-4 sm:grid-cols-3">
            {e.media.map((m, i) => (
              <figure key={i} className="overflow-hidden rounded-xl border border-[#e6e9f4]">
                {m.image && <img src={m.image} alt="" className="aspect-[4/3] w-full object-cover" />}
                <figcaption className="p-2 text-xs">{m.url ? <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-[#4f46e5]">{m.title} ↗</a> : m.title}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </>
  );
  return (
    <Shell branch={branch} active={titles[kind]} title={`Detail ${titles[kind].toLowerCase()}`} actions={<><a href={root} className={outline}>← Kembali</a><a href={`${root}/item/${slug}`} className={primary}>✎ Edit</a></>}>
      <div className={`${card} mx-auto max-w-3xl p-6`}>{body}</div>
    </Shell>
  );
}
