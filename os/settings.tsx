'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { Icon, type IconName } from './icons';
import { play, sounds, useOS, walls, widgetSpecs, type WidgetId } from './state';
import { liveWallpapers, youtubeId, youtubeThumb } from './youtube';

/* eslint-disable @next/next/no-img-element */
const tabs: [string, string, IconName, string][] = [
  ['appearance', 'Appearance', 'brush', '#3a3a3f'], ['wallpaper', 'Wallpaper', 'image', '#2bb3c9'], ['displays', 'Displays', 'sun', '#0a84ff'],
  ['widgets', 'Widgets', 'widgets', '#8e5cf7'], ['about', 'About', 'info', '#8e8e93'],
];
const fonts = [['jakarta', 'Plus Jakarta'], ['inter', 'Inter'], ['geist', 'Geist']] as const;

const Card = ({ children }: { children: ReactNode }) => <div className="divide-y divide-line rounded-2xl bg-black/[.045] px-4 dark:bg-white/[.055]">{children}</div>;
const Row = ({ label, children }: { label: ReactNode; children: ReactNode }) => <div className="flex min-h-12 flex-wrap items-center justify-between gap-3 py-2.5 text-[13px]"><span>{label}</span>{children}</div>;
const Switch = ({ label, on, change }: { label: string; on: boolean; change: (v: boolean) => void }) => (
  <Row label={label}><input type="checkbox" role="switch" aria-label={label} checked={on} onChange={(e) => change(e.target.checked)} className="switch" /></Row>
);
const Choice = ({ on, onClick, children }: { on?: boolean; onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${on ? 'bg-[#0a84ff] text-white' : 'bg-black/[.07] hover:bg-black/15 dark:bg-white/10 dark:hover:bg-white/20'}`}>{children}</button>
);

export default function Settings({ slug }: { slug?: string }) {
  const { site, settings: s, set, setLang } = useOS();
  const [tab, setTab] = useState(slug ?? 'appearance');
  useEffect(() => {
    if (slug) setTab(slug);
  }, [slug]);
  const [link, setLink] = useState('');
  const [bad, setBad] = useState(false);
  const fixed = liveWallpapers.map(youtubeId).filter((v): v is string => !!v);
  const videos = [...new Set([...fixed, ...s.saved, ...(s.live ? [s.live] : [])])];
  const addLive = (e: React.FormEvent) => {
    e.preventDefault();
    const video = youtubeId(link);
    setBad(!video);
    if (!video) return;
    set({ live: video, saved: [...new Set([...s.saved, video])], animate: true });
    setLink('');
  };
  const initials = site.name.split(' ').map((w) => w[0]).join('').slice(0, 2);
  const [id, name, animated] = walls[s.wall];
  const looks = [
    ['Auto', s.auto, () => set({ auto: true }), 'linear-gradient(135deg,#e8e8ec 50%,#2c2c30 50%)'],
    ['Light', !s.auto && !s.dark, () => set({ dark: false }), 'linear-gradient(160deg,#f7f7f9,#d6d6dc)'],
    ['Dark', !s.auto && s.dark, () => set({ dark: true }), 'linear-gradient(160deg,#4a4a50,#1f1f23)'],
  ] as const;
  const grid = (moving: boolean) => (
    <div>
      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider opacity-45">{moving ? 'Dynamic' : 'Still'}</p>
      <div className="grid grid-cols-3 gap-2.5">
        {walls.map(([wid, wname, anim], i) => anim === moving && (
          <button key={wid} type="button" title={wname} aria-label={wname} onClick={() => set({ wall: i, rotate: false })}>
            <img src={`/wallpapers/${wid}-thumb.webp`} alt="" className={`aspect-[16/9] w-full rounded-lg object-cover transition-transform hover:scale-[1.03] ${!s.live && s.wall === i ? 'ring-2 ring-[#0a84ff] ring-offset-2 ring-offset-[var(--window)]' : ''}`} />
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="flex h-full max-md:flex-col">
      <aside className="flex shrink-0 flex-col border-line bg-black/[.04] px-2.5 pb-2.5 pt-12 max-md:border-b md:w-48 md:border-r dark:bg-white/[.05]">
        <div className="mb-3 flex items-center gap-2.5 px-1 max-md:hidden">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#a5a9b4] to-[#6f7380] text-xs font-bold text-white">{initials}</span>
          <span className="min-w-0 leading-tight"><b className="block truncate text-[13px]">{site.name}</b><span className="block truncate text-[11px] opacity-50">{site.role}</span></span>
        </div>
        <nav className="flex gap-0.5 overflow-auto text-[13px] md:flex-col">
          {tabs.map(([key, label, ic, color]) => (
            <button key={key} type="button" aria-current={tab === key} onClick={() => setTab(key)} className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-left ${tab === key ? 'bg-black/10 dark:bg-white/[.13]' : 'hover:bg-black/5 dark:hover:bg-white/[.07]'}`}>
              <span style={{ background: color }} className="grid h-[22px] w-[22px] place-items-center rounded-md text-white"><Icon name={ic} /></span>{label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <h2 data-handle className="shrink-0 px-4 py-3.5 text-[15px] font-bold capitalize">{tab}</h2>
        <div className="min-h-0 flex-1 space-y-4 overflow-auto px-5 pb-6 pt-1">
          {tab === 'appearance' && (
            <Card>
              <Row label="Appearance">
                <span className="flex gap-3">
                  {looks.map(([label, on, run, bg]) => (
                    <button key={label} type="button" onClick={run} className="text-center text-[11px]">
                      <span style={{ background: bg }} className={`block h-11 w-[68px] rounded-lg ${on ? 'ring-2 ring-[#0a84ff] ring-offset-2 ring-offset-[var(--window)]' : ''}`} />
                      <span className={`mt-1 block ${on ? '' : 'opacity-55'}`}>{label}</span>
                    </button>
                  ))}
                </span>
              </Row>
              <Switch label="Auto-rotate wallpaper (2 min)" on={s.rotate} change={(rotate) => set({ rotate })} />
              <Row label="System font"><span className="flex gap-1.5">{fonts.map(([f, label]) => <Choice key={f} on={s.font === f} onClick={() => set({ font: f })}>{label}</Choice>)}</span></Row>
              <Switch label="Play UI sound effects" on={s.sound} change={(sound) => set({ sound })} />
              <Row label="Sound palette"><span className="flex max-w-sm flex-wrap justify-end gap-1.5">{Object.keys(sounds).map((k) => <Choice key={k} onClick={() => play(k as keyof typeof sounds)}>{k}</Choice>)}</span></Row>
              <Row label="Language"><span className="flex gap-1.5"><Choice on={site.lang === 'en'} onClick={() => setLang('en')}>English</Choice><Choice on={site.lang === 'id'} onClick={() => setLang('id')}>Bahasa Indonesia</Choice></span></Row>
            </Card>
          )}
          {tab === 'wallpaper' && (
            <>
              <Card>
                <div className="flex items-center gap-4 py-3">
                  <img src={s.live ? youtubeThumb(s.live) : `/wallpapers/${id}-thumb.webp`} alt="" className="h-20 w-36 rounded-lg object-cover" />
                  <span><b className="block text-sm">{s.live ? 'Live wallpaper' : name}</b><span className="text-xs opacity-55">{s.live ? 'YouTube, without sound' : animated ? 'Moving gradient' : 'Still gradient'}</span></span>
                </div>
                <Switch label="Animate wallpaper" on={s.animate} change={(animate) => set({ animate })} />
                <Switch label="Auto-rotate wallpaper (2 min)" on={s.rotate} change={(rotate) => set({ rotate })} />
              </Card>
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider opacity-45">Live from YouTube</p>
                <form onSubmit={addLive} className="flex gap-2">
                  <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Paste a YouTube link" aria-label="YouTube link" className="field" />
                  <button type="submit" className="btn-primary">Set</button>
                </form>
                {bad && <p role="alert" className="mt-1.5 text-xs text-[#ff453a]">That is not a YouTube video link.</p>}
                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                  {videos.map((v) => (
                    <div key={v} className="group relative">
                      <button type="button" aria-label={`Live wallpaper ${v}`} onClick={() => set({ live: v, animate: true })} className="block w-full">
                        <img src={youtubeThumb(v)} alt="" className={`aspect-[16/9] w-full rounded-lg object-cover ${s.live === v ? 'ring-2 ring-[#0a84ff] ring-offset-2 ring-offset-[var(--window)]' : ''}`} />
                      </button>
                      {!fixed.includes(v) && <button type="button" aria-label="Remove live wallpaper" onClick={() => set({ saved: s.saved.filter((x) => x !== v), ...(s.live === v ? { live: null } : {}) })} className="absolute -right-1.5 -top-1.5 hidden h-5 w-5 place-items-center rounded-full bg-black/80 text-white group-hover:grid"><Icon name="close" size={10} /></button>}
                    </div>
                  ))}
                </div>
              </div>
              {grid(true)}
              {grid(false)}
            </>
          )}
          {tab === 'displays' && (
            <Card>
              <Row label="Brightness">
                <span className="flex min-w-0 flex-1 items-center justify-end gap-2.5 opacity-90">
                  <Icon name="sun" size={12} />
                  <input type="range" min={40} max={100} aria-label="Brightness" value={s.brightness} onChange={(e) => set({ brightness: Number(e.target.value) })} className="w-44 accent-[#0a84ff]" />
                  <Icon name="sun" size={17} />
                </span>
              </Row>
            </Card>
          )}
          {tab === 'widgets' && <Card>{(Object.keys(widgetSpecs) as WidgetId[]).map((w) => <Switch key={w} label={widgetSpecs[w].name} on={!s.hidden.includes(w)} change={(on) => set({ hidden: on ? s.hidden.filter((x) => x !== w) : [...s.hidden, w] })} />)}</Card>}
          {tab === 'about' && (
            <>
              <div className="text-center">
                <span className="mx-auto grid h-20 w-20 place-items-center rounded-2xl border border-line bg-black/[.04] dark:bg-white/[.06]"><img src="/brand-logo.svg" alt="" className="h-14 w-14" /></span>
                <p className="mt-3 text-xl font-bold">{site.name}</p>
                <p className="text-[13px] opacity-50">{site.email || site.role}</p>
              </div>
              <Card>
                <Row label="System"><span className="opacity-55">Desktop Portfolio</span></Row>
                <Row label="Built with"><span className="opacity-55">Next.js, React, TypeScript, Tailwind CSS</span></Row>
                <Row label="Copyright"><span className="opacity-55">© {new Date().getFullYear()} {site.name}</span></Row>
                {site.repo && <Row label="Source"><a href={site.repo} target="_blank" rel="noopener noreferrer" className="text-[#0a84ff]">View on GitHub</a></Row>}
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
