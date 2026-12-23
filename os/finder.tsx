'use client';
import { useEffect, useState } from 'react';
import { icon, type Site } from './data';
import { Icon, type IconName } from './icons';
import { load, save, useOS } from './state';
import { Gallery } from './experience';

/* eslint-disable @next/next/no-img-element */
type Project = Site['projects'][number];
const colors = ['#0a84ff', '#30d158', '#ff9f0a', '#ff453a', '#64d2ff', '#bf5af2'];
const isSource = (p: Project) => !!p.url?.includes('github.com');
const kind = (p: Project) => (p.body.trim() ? 'Case Study' : p.url ? 'Public' : 'Private');

function CaseStudy({ p }: { p: Project }) {
  const { site, open } = useOS();
  const at = site.projects.findIndex((x) => x.slug === p.slug);
  const near = [site.projects[at - 1], site.projects[at + 1]];
  const job = site.experience.find((e) => e.slug === p.work);
  return (
    <div className="flex h-full flex-col">
      <div data-handle className="flex h-12 shrink-0 items-center justify-between border-b border-line pl-[84px] pr-4 text-xs">
        <button type="button" onClick={() => open('finder')} className="tool gap-1 px-2.5"><Icon name="back" />All projects</button>
        <span className="truncate font-mono opacity-50">Project file / {p.slug}</span>
      </div>
      <article className="mx-auto w-full max-w-3xl flex-1 overflow-auto p-6">
        <div className="grid gap-5 border-b border-line pb-5 md:grid-cols-[1fr_12rem]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#0a84ff]">{p.year} / {job && p.workShows === 'role' ? job.role : p.role}</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">{p.title}</h1>
            <p className="mt-2 opacity-70">{p.summary}</p>
          </div>
          <dl className="space-y-2 text-sm">
            {[['Client', p.client || '—'], ['Visibility', p.url ? 'Public' : 'Private']].map(([k, v]) => <div key={k} className="rounded-xl border border-line p-3"><dt className="font-mono text-[10px] uppercase opacity-50">{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
        {p.cover ? <img src={p.cover} alt="" className="mt-5 w-full rounded-xl" /> : <div className="mt-5 grid aspect-[16/7] place-items-center rounded-xl bg-gradient-to-br from-[#111827] to-[#0a3d8f] font-serif text-6xl text-white">{p.title[0]}</div>}
        <div className="prose-md" dangerouslySetInnerHTML={{ __html: p.body }} />
        {job && p.workShows === 'role' && (
          <section className="mt-5 rounded-xl border border-line p-4 text-sm">
            <h2 className="font-mono text-[10px] uppercase opacity-50">My role</h2>
            <p className="mt-1 font-semibold">{job.role}</p>
            <p className="text-xs opacity-60">{[job.period, job.type, job.location].filter(Boolean).join(' · ')}</p>
            <p className="mt-3 whitespace-pre-line leading-6 opacity-80">{job.description || job.summary}</p>
          </section>
        )}
        {job && p.workShows === 'media' && <Gallery media={job.media} />}
        {job && p.workShows === 'role' && <h2 className="mt-5 font-mono text-[10px] uppercase opacity-50">Skills</h2>}
        <p className="mt-4 flex flex-wrap gap-1.5">{p.tags.map((t) => <span key={t} className="rounded-md border border-line px-2 py-0.5 text-xs">{t}</span>)}</p>
        {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 inline-block">Visit project ↗</a>}
        <nav className="mt-6 flex justify-between border-t border-line pt-4 text-sm">
          {near.map((n, i) => (n ? <button key={n.slug} type="button" onClick={() => open('finder', n.slug)} className="hover:text-[#0a84ff]">{i ? `${n.title} →` : `← ${n.title}`}</button> : <span key={i} />))}
        </nav>
      </article>
    </div>
  );
}

export default function Finder({ slug }: { slug?: string }) {
  const { site, open } = useOS();
  const [past, setPast] = useState<{ views: string[]; at: number }>({ views: ['all'], at: 0 });
  const [picked, setPicked] = useState('');
  const [query, setQuery] = useState<string | null>(null);
  const [list, setList] = useState(false);
  const [recents, setRecents] = useState<string[]>([]);
  const view = past.views[past.at];
  const go = (next: string) => next !== view && setPast({ views: [...past.views.slice(0, past.at + 1), next], at: past.at + 1 });
  const current = site.projects.find((p) => p.slug === slug);

  useEffect(() => {
    const seen = load<string[]>('pf-recents', []);
    const next = slug ? [slug, ...seen.filter((x) => x !== slug)].slice(0, 8) : seen;
    if (slug) save('pf-recents', next);
    setRecents(next);
  }, [slug]);

  if (current) return <CaseStudy p={current} />;

  const tags = [...new Set(site.projects.flatMap((p) => p.tags))].slice(0, 6);
  const categories = [['developer', 'Developer'], ['video', 'Video']].filter(([c]) => site.projects.some((p) => p.category === c));
  const match: Record<string, (p: Project) => boolean> = {
    all: () => true, recents: (p) => recents.includes(p.slug), live: (p) => !!p.url && !isSource(p), source: isSource,
  };
  const found = site.projects.filter(match[view] ?? ((p) => p.category === view || p.tags.includes(view)));
  if (view === 'recents') found.sort((a, b) => recents.indexOf(a.slug) - recents.indexOf(b.slug));
  const shown = found.filter((p) => p.title.toLowerCase().includes((query ?? '').toLowerCase()));
  const sel = shown.find((p) => p.slug === picked) ?? shown[0];
  const first = site.name.split(' ')[0].toLowerCase();
  const favorites: [string, string, IconName][] = [['recents', 'Recents', 'clock'], ['all', 'All Projects', 'folder'], ['live', 'Live Deployments', 'globe'], ['source', 'Open Source', 'spark']];
  const title = favorites.find(([k]) => k === view)?.[1] ?? categories.find(([k]) => k === view)?.[1] ?? (view === 'here' ? first : view);
  const item = (key: string, label: string, mark: React.ReactNode) => (
    <button key={key} type="button" aria-current={view === key} onClick={() => go(key)} className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-left ${view === key ? 'bg-black/10 dark:bg-white/[.13]' : 'hover:bg-black/5 dark:hover:bg-white/[.07]'}`}>{mark}<span className="truncate">{label}</span></button>
  );
  const heading = (text: string) => <p className="px-2 pb-1 pt-3 text-[11px] font-bold opacity-40 max-md:hidden">{text}</p>;
  const choose = (p: Project) => (sel?.slug === p.slug && matchMedia('(pointer:coarse)').matches ? open('finder', p.slug) : setPicked(p.slug));

  return (
    <div className="flex h-full max-md:flex-col">
      <aside data-handle className="shrink-0 border-line bg-black/[.04] px-2.5 pb-2 pt-10 text-[13px] max-md:border-b md:w-52 md:overflow-auto md:border-r dark:bg-white/[.05]">
        <nav className="flex gap-0.5 max-md:overflow-auto md:block">
          {heading('Favorites')}
          {favorites.map(([key, label, ic]) => item(key, label, <span className="text-[#0a84ff]"><Icon name={ic} size={15} /></span>))}
          {heading('Locations')}
          {item('here', first, <span className="opacity-60"><Icon name="laptop" size={15} /></span>)}
          {heading('Tags')}
          {[...categories, ...tags.map((t) => [t, t])].map(([key, label], i) => item(key, label, <span style={{ background: colors[i % colors.length] }} className="mx-0.5 h-2.5 w-2.5 shrink-0 rounded-full" />))}
        </nav>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div data-handle className="flex h-14 shrink-0 items-center gap-3 px-3">
          <span className="toolset">
            <button type="button" aria-label="Back" disabled={past.at === 0} onClick={() => setPast({ ...past, at: past.at - 1 })} className="tool w-8"><Icon name="back" /></button>
            <button type="button" aria-label="Forward" disabled={past.at === past.views.length - 1} onClick={() => setPast({ ...past, at: past.at + 1 })} className="tool w-8"><Icon name="forward" /></button>
          </span>
          <h2 className="min-w-0 flex-1 truncate text-[15px] font-bold">{title}</h2>
          {query !== null && <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); setQuery(null); } }} placeholder="Search" aria-label="Search projects" className="field !w-40" />}
          <span className="toolset">
            <button type="button" aria-label="Search" aria-pressed={query !== null} onClick={() => setQuery(query === null ? '' : null)} className="tool w-8"><Icon name="search" /></button>
          </span>
          <span className="toolset">
            <button type="button" aria-label="Icon view" aria-pressed={!list} onClick={() => setList(false)} className="tool w-8"><Icon name="widgets" /></button>
            <button type="button" aria-label="List view" aria-pressed={list} onClick={() => setList(true)} className="tool w-8"><Icon name="rows" /></button>
          </span>
        </div>

        <div className="flex min-h-0 flex-1 border-t border-line">
          <ul className={`min-w-0 flex-1 content-start overflow-auto p-4 ${list ? 'space-y-0.5' : 'grid grid-cols-[repeat(auto-fill,minmax(98px,1fr))] gap-x-2 gap-y-4'}`}>
            {shown.map((p) => {
              const on = sel?.slug === p.slug;
              return (
                <li key={p.slug}>
                  <button type="button" onClick={() => choose(p)} onDoubleClick={() => open('finder', p.slug)} onKeyDown={(e) => e.key === 'Enter' && open('finder', p.slug)} className={list ? `flex w-full items-center gap-3 rounded-lg px-2 py-1 text-left text-[13px] ${on ? 'bg-[#0a64d8] text-white' : ''}` : 'flex w-full flex-col items-center'}>
                    <span className={list ? 'shrink-0' : `rounded-xl px-2 py-1 ${on ? 'bg-black/10 dark:bg-white/10' : ''}`}><img src={icon('folder')} alt="" draggable={false} className={list ? 'h-5 w-5' : 'h-16 w-16'} /></span>
                    <span className={list ? 'min-w-0 flex-1 truncate' : `mt-1 line-clamp-2 rounded-md px-1.5 text-center text-xs font-medium ${on ? 'bg-[#0a64d8] text-white' : ''}`}>{p.title}</span>
                    <span className={list ? 'text-[11px] opacity-60' : 'mt-0.5 text-center text-[11px] opacity-45'}>{p.year} · {kind(p)}</span>
                  </button>
                </li>
              );
            })}
            {!shown.length && <li className="col-span-full pt-6 text-center text-sm opacity-50">{view === 'recents' ? 'Nothing opened yet.' : 'No projects here.'}</li>}
          </ul>

          {sel && (
            <aside className="w-64 shrink-0 overflow-auto border-l border-line p-4 text-[13px] max-lg:hidden">
              {sel.cover ? <img src={sel.cover} alt="" className="aspect-[2/1] w-full rounded-lg object-cover" /> : <div className="grid aspect-[2/1] place-items-center rounded-lg bg-gradient-to-br from-[#111827] to-[#0a3d8f] font-serif text-4xl text-white">{sel.title[0]}</div>}
              <h3 className="mt-3 text-center text-[15px] font-bold leading-tight">{sel.title}</h3>
              <p className="mt-1 text-center text-xs opacity-50">{sel.role} · {sel.year}</p>
              <p className="mt-3 border-t border-line pt-3 leading-relaxed opacity-70">{sel.summary}</p>
              {!!sel.tags.length && (
                <>
                  <p className="mt-4 text-[11px] font-bold uppercase opacity-40">Stack</p>
                  <p className="mt-1.5 flex flex-wrap gap-1.5">{sel.tags.map((t) => <span key={t} className="rounded-md bg-black/[.07] px-2 py-0.5 text-xs dark:bg-white/10">{t}</span>)}</p>
                </>
              )}
              <button type="button" onClick={() => open('finder', sel.slug)} className="btn-primary mt-4 w-full">Open case study</button>
              {sel.url && <a href={sel.url} target="_blank" rel="noopener noreferrer" className="mt-2 block text-center text-xs text-[#0a84ff]">Visit project ↗</a>}
            </aside>
          )}
        </div>
        <p className="flex shrink-0 justify-between gap-3 border-t border-line px-3 py-1 text-[11px] opacity-45">
          <span>{shown.length} {shown.length === 1 ? 'item' : 'items'}</span><span className="truncate">Double-click a folder to open case study</span>
        </p>
      </div>
    </div>
  );
}
