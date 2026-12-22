'use client';
import { useState } from 'react';
import { apps, icon, type AppId } from './data';
import { Icon } from './icons';
import { useOS, walls, type Note } from './state';

/* eslint-disable @next/next/no-img-element */
export type Result = { group: string; title: string; sub: string; icon: string; run: () => void };

export function useResults(): Result[] {
  const { site, open, gallery } = useOS();
  const sub: Partial<Record<AppId, string>> = { cv: 'CV.pdf resume', finder: 'Projects', contacts: 'About me', blog: 'Blog', settings: 'Wallpaper, appearance' };
  return [
    ...(Object.keys(apps) as AppId[]).map((id) => ({ group: 'Applications', title: apps[id].name, sub: sub[id] ?? apps[id].name, icon: apps[id].icon, run: () => open(id) })),
    { group: 'Applications', title: 'Add Widgets', sub: 'Widget gallery', icon: 'widgets', run: gallery },
    ...site.projects.map((p) => ({ group: 'Projects', title: p.title, sub: `${p.summary} ${p.tags.join(' ')}`, icon: 'folder', run: () => open('finder', p.slug) })),
    ...site.posts.map((p) => ({ group: 'Writing', title: p.title, sub: p.excerpt, icon: 'folder-documents', run: () => open('blog', p.slug) })),
    ...site.experience.map((e) => ({ group: 'Experience', title: e.company, sub: `${e.role} ${e.summary}`, icon: 'contacts', run: () => open('contacts') })),
    ...site.skills.map((s) => ({ group: 'Skills', title: s.name, sub: s.group, icon: 'notes', run: () => open('notes') })),
    ...(site.github ? [{ group: 'Links', title: 'GitHub', sub: site.github, icon: 'vscode', run: () => void window.open(site.github, '_blank', 'noopener') }] : []),
  ];
}

export function Spotlight({ onDone, closing }: { onDone: () => void; closing: boolean }) {
  const all = useResults();
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const q = query.trim().toLowerCase();
  const list = q ? all.filter((r) => `${r.title} ${r.sub} ${r.group}`.toLowerCase().includes(q)).slice(0, 8) : [];
  const pick = (r?: Result) => { if (r) { onDone(); r.run(); } };
  return (
    <div data-panel className={`panel left-1/2 top-24 w-[min(34rem,92vw)] -translate-x-1/2 ${closing ? 'pop-out' : 'pop-in'}`}>
      <input autoFocus value={query} placeholder="Spotlight Search" aria-label="Spotlight Search" className="w-full bg-transparent px-3 py-2 text-xl outline-none"
        onChange={(e) => { setQuery(e.target.value); setAt(0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setAt(Math.min(at + 1, list.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(at - 1, 0)); }
          if (e.key === 'Enter') pick(list[at]);
        }} />
      {q && (
        <ul className="border-t border-line pt-1">
          {list.map((r, i) => (
            <li key={`${r.group}${r.title}`}>
              {list[i - 1]?.group !== r.group && <p className="px-2 pt-2 text-[11px] opacity-50">{r.group}</p>}
              <button type="button" onPointerEnter={() => setAt(i)} onClick={() => pick(r)} className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left ${i === at ? 'bg-[#0a84ff] text-white' : ''}`}>
                <img src={icon(r.icon)} alt="" className="h-7 w-7" /><span className="min-w-0"><span className="block text-sm">{r.title}</span><span className="block truncate text-xs opacity-60">{r.sub}</span></span>
              </button>
            </li>
          ))}
          {!list.length && <li className="px-2 py-3 text-sm opacity-60">No results.</li>}
        </ul>
      )}
    </div>
  );
}

export function Launcher({ onDone, closing }: { onDone: () => void; closing: boolean }) {
  const all = useResults().filter((r) => r.group === 'Applications');
  const [query, setQuery] = useState('');
  const shown = all.filter((r) => r.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <div data-panel onClick={(e) => !(e.target as HTMLElement).closest('button,input') && onDone()} className={`absolute inset-0 z-[850] overflow-auto bg-[#3a2c3c]/30 px-6 pb-32 pt-24 text-white backdrop-blur-[60px] backdrop-saturate-150 ${closing ? 'fade-out' : 'fade-in'}`}>
      <label className="mx-auto flex h-9 w-60 items-center gap-2.5 rounded-xl border border-white/20 bg-white/15 px-3 shadow-lg">
        <Icon name="search" />
        <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && shown[0]) { onDone(); shown[0].run(); } }} placeholder="Search" aria-label="Search apps" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/55" />
      </label>
      <div className={`mx-auto mt-16 grid max-w-[58rem] grid-cols-3 gap-y-9 sm:grid-cols-4 md:grid-cols-6 ${closing ? 'pop-out' : 'pop-in'}`}>
        {shown.map((r) => (
          <button key={r.title} type="button" onClick={() => { onDone(); r.run(); }} className="group flex flex-col items-center gap-3 text-[13px] font-medium [text-shadow:0_1px_3px_rgb(0_0_0/.5)]">
            <img src={icon(r.icon)} alt="" draggable={false} className="h-[78px] w-[78px] drop-shadow-[0_10px_14px_rgb(0_0_0/.35)] transition-transform group-hover:scale-110 group-active:scale-95" />{r.title}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Control({ closing }: { closing: boolean }) {
  const { site, settings: s, set, setLang, gallery } = useOS();
  const tile = (label: string, value: string, glyph: string, on: boolean, run: () => void) => (
    <button type="button" onClick={run} className="tile flex items-center gap-2 text-left">
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${on ? 'bg-[#0a84ff] text-white' : 'bg-black/10 dark:bg-white/15'}`}>{glyph}</span>
      <span className="min-w-0"><b className="block">{label}</b><span className="opacity-60">{value}</span></span>
    </button>
  );
  const next = (s.wall + 1) % walls.length;
  return (
    <div data-panel className={`panel right-2 top-9 grid w-72 grid-cols-2 gap-2 text-xs ${closing ? 'pop-out' : 'pop-in'}`}>
      {tile('Dark Mode', s.dark ? 'On' : 'Off', '☾', s.dark, () => set({ dark: !s.dark }))}
      {tile('Full Screen', 'Toggle', '⤢', false, () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}))}
      {tile('Wallpaper', walls[s.wall][1], '▦', true, () => set({ wall: next }))}
      {tile('Sound', s.sound ? 'On' : 'Off', '♪', s.sound, () => set({ sound: !s.sound }))}
      {tile('Focus', s.focus ? 'On' : 'Off', '◔', s.focus, () => set({ focus: !s.focus }))}
      {tile('Widgets', 'Add / Remove', '▣', false, gallery)}
      <label className="tile col-span-2"><b>Display</b><input type="range" min={40} max={100} value={s.brightness} onChange={(e) => set({ brightness: Number(e.target.value) })} className="w-full" /></label>
      <button type="button" onClick={() => setLang(site.lang === 'id' ? 'en' : 'id')} className="tile col-span-2 flex justify-between"><b>Language</b><span>{site.lang === 'id' ? 'Bahasa Indonesia' : 'English'} ⇄</span></button>
    </div>
  );
}

export function Notifications({ items, onClear, closing }: { items: Note[]; onClear: () => void; closing: boolean }) {
  const { open } = useOS();
  return (
    <div data-panel className={`panel bottom-2 right-2 top-9 w-80 overflow-auto ${closing ? 'slide-out' : 'slide-in'}`}>
      <p className="flex justify-between p-1 text-sm font-bold">Notifications<button type="button" onClick={onClear} className="text-xs font-normal opacity-60">Clear All</button></p>
      {items.map((n) => (
        <article key={n.id} className="tile mt-2 text-xs">
          <p className="flex items-center gap-1.5 opacity-60"><img src={icon(apps[n.app].icon)} alt="" className="h-4 w-4" />{apps[n.app].name} · {new Date(n.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          <p className="mt-1 text-[13px] font-semibold">{n.title}</p><p className="opacity-70">{n.body}</p>
          <button type="button" onClick={() => open(n.app)} className="mt-1 float-right text-[#0a84ff]">Open {apps[n.app].name}</button>
        </article>
      ))}
      {!items.length && <p className="p-4 text-center text-sm opacity-50">No notifications</p>}
    </div>
  );
}

const steps = {
  en: [['Start with CV & Projects', 'Double-click CV.pdf or Projects to jump into the resume and selected work.', 'icons'], ['Menu bar tools', 'Tidy the layout, search everything, or change settings from the top right.', 'controls'], ['The Dock', 'Open every app from here. Widgets on the desktop can be dragged and resized.', 'dock']],
  id: [['Mulai dari CV & Proyek', 'Klik dua kali CV.pdf atau Proyek untuk melihat resume dan karya pilihan.', 'icons'], ['Alat di menu bar', 'Rapikan layout, cari apa saja, atau ubah pengaturan dari kanan atas.', 'controls'], ['Dock', 'Buka semua aplikasi dari sini. Widget di desktop bisa digeser dan diubah ukurannya.', 'dock']],
};
export function Tour({ step, setStep, onDone, closing }: { step: number; setStep: (n: number) => void; onDone: () => void; closing: boolean }) {
  const { site, open } = useOS();
  const [lang, setLang] = useState(site.lang);
  const [title, text, target] = steps[lang][step];
  const place = target === 'dock' ? 'bottom-24 left-1/2 -translate-x-1/2' : target === 'controls' ? 'right-3 top-10' : 'right-32 top-10 max-md:right-3';
  return (
    <>
      <style>{`[data-tour="${target}"]{outline:2px solid #0a84ff;outline-offset:4px;border-radius:14px;box-shadow:0 0 0 8px rgb(10 132 255 / .2)}`}</style>
      <div data-panel role="dialog" aria-label={title} className={`panel ${place} w-72 !bg-[#1d1f26] p-4 text-white ${closing ? 'pop-out' : 'pop-in'}`}>
        <p className="flex items-center justify-between text-xs text-white/60">
          {step + 1} / {steps[lang].length}
          <span className="flex items-center gap-2"><span className="seg">{(['en', 'id'] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}</span><button type="button" aria-label="Close" onClick={onDone}>✕</button></span>
        </p>
        <p className="mt-2 font-bold">{title}</p>
        <p className="mt-1 text-[13px] text-white/70">{text}</p>
        {step === 0 && <button type="button" onClick={() => open('cv')} className="mt-2 text-xs text-[#4da3ff]">Open CV.pdf →</button>}
        <p className="mt-3 flex justify-between border-t border-white/10 pt-3 text-xs">
          <button type="button" onClick={onDone} className="text-white/50">{lang === 'id' ? 'Lewati' : 'Skip'}</button>
          <button type="button" onClick={() => (step < 2 ? setStep(step + 1) : onDone())} className="rounded-full bg-white px-4 py-1 font-semibold text-black">{step < 2 ? (lang === 'id' ? 'Lanjut' : 'Next') : lang === 'id' ? 'Selesai' : 'Done'}</button>
        </p>
      </div>
    </>
  );
}
