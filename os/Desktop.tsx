'use client';
import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import AppView from './apps';
import { apps, fromPath, icon, routes, type AppId, type Site } from './data';
import { startDrag, useNow, usePresence, useViewport, magnifyDock } from './hooks';
import { Icon } from './icons';
import { PlayerCard, PlayerProvider, usePlayer } from './player';
import { Control, Launcher, Notifications, Spotlight, Tour } from './panels';
import { defaults, load, OSContext, play, save, walls, widgetSpecs, type Box, type Note, type OS, type Settings, type WidgetId } from './state';
import { Frame, widgetViews } from './widgets';
import Window, { type Win } from './Window';
import { LiveWallpaper } from './youtube';

/* eslint-disable @next/next/no-img-element */
type Panel = 'spotlight' | 'control' | 'notes' | 'apps' | 'trash' | 'player' | null;
type Item = { label: string; run: () => void; checked?: boolean } | null;
type Menu = { x: number; y: number; key: string; items: Item[] };
type Pos = { x: number; y: number };

const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);
const glyphs = {
  tidy: 'M2.5 2.5h4.5v4.5h-4.5z M9 2.5h4.5v4.5H9z M2.5 9h4.5v4.5h-4.5z M9 9h4.5v4.5H9z',
  help: 'M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z M6 6.2a2 2 0 1 1 2.7 1.9c-.5.2-.7.6-.7 1.1v.3 M8 11.6v.01',
  search: 'M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M10.7 10.7 14 14',
  control: 'M2 5h6 M12 5h2 M2 11h2 M8 11h6 M10 6.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z M6 12.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z',
};

function Island({ name, idle, onClick }: { name: string; idle: string; onClick: () => void }) {
  const { playing, track } = usePlayer();
  return (
    <button type="button" aria-label="Now playing" onClick={onClick} className="island max-lg:hidden">
      <i>{name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</i><b>{name.split(' ')[0]}</b><span><Icon name="volume" size={12} /><em>{playing ? track.title : idle}</em></span>
    </button>
  );
}

/** Susun widget dari kiri ke kanan, pindah baris kalau tidak muat. */
function arrange(ids: WidgetId[], width: number) {
  const out = {} as Record<WidgetId, Box>;
  let x = 16, y = 12, row = 0;
  for (const id of ids) {
    const { w, h } = widgetSpecs[id];
    if (x + w > width - 120 && x > 16) { x = 16; y += row + 14; row = 0; }
    out[id] = { x, y, w, h };
    x += w + 14;
    row = Math.max(row, h);
  }
  return out;
}

export default function Desktop({ site }: { site: Site }) {
  const pathname = usePathname();
  const router = useRouter();
  const view = useViewport();
  const mobile = view.w < 768;
  const now = useNow(10_000);
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(defaults);
  const [wins, setWins] = useState<Win[]>([]);
  const [boxes, setBoxes] = useState<Partial<Record<WidgetId, Box>>>({});
  const [icons, setIcons] = useState<Record<string, Pos>>({});
  const [selected, setSelected] = useState('');
  const [panel, setPanel] = useState<Panel>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [tour, setTour] = useState<number | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [banner, setBanner] = useState<Note | null>(null);
  const [memo, setMemoState] = useState(site.tagline);
  const [trash, setTrashState] = useState<string[]>([]);

  useEffect(() => {
    setSettings({ ...defaults, ...load('pf-settings', {}) });
    setBoxes(load('pf-widgets', {}));
    setIcons(load('pf-icons', {}));
    setMemoState(load('pf-memo', site.tagline));
    setTrashState(load('pf-trash', []));
    setNotes([{ id: 1, app: 'mail', title: site.name, body: 'Welcome! Explore the projects or send a message.', at: Date.now() }]);
    if (!load('pf-toured', false) && innerWidth >= 768) setTour(0);
    setReady(true);
  }, [site]);

  const set = useCallback((patch: Partial<Settings>) => setSettings((s) => {
    const next = { ...s, ...patch };
    if (patch.dark !== undefined && patch.auto === undefined) next.auto = false;
    // memilih wallpaper biasa mematikan live wallpaper
    if (patch.wall !== undefined && patch.live === undefined) next.live = null;
    save('pf-settings', next);
    return next;
  }), []);
  const click = useCallback(() => { if (settings.sound) play(); }, [settings.sound]);

  useEffect(() => { document.documentElement.classList.toggle('dark', settings.dark); }, [settings.dark]);
  useEffect(() => { document.documentElement.style.setProperty('--ui-font', `var(--font-${settings.font})`); }, [settings.font]);
  useEffect(() => {
    if (!settings.auto) return;
    const media = matchMedia('(prefers-color-scheme: dark)');
    const follow = () => set({ dark: media.matches, auto: true });
    follow();
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, [settings.auto, set]);
  useEffect(() => {
    if (!settings.rotate) return;
    const id = setInterval(() => set({ wall: (settings.wall + 1) % walls.length }), 120_000);
    return () => clearInterval(id);
  }, [settings.rotate, settings.wall, set]);
  useEffect(() => {
    if (!banner) return;
    const id = setTimeout(() => setBanner(null), 4000);
    return () => clearTimeout(id);
  }, [banner]);

  const top = (list: Win[]) => Math.max(0, ...list.map((w) => w.z)) + 1;
  const show = useCallback((app: AppId, slug?: string) => setWins((list) =>
    list.some((w) => w.app === app)
      ? list.map((w) => (w.app === app ? { ...w, slug, min: false, closing: false, z: top(list) } : w))
      : [...list, { app, slug, z: top(list), min: false, max: false }]), []);
  // link langsung serta tombol back/forward
  useEffect(() => {
    const r = fromPath(pathname);
    if (r) show(r.app, r.slug);
  }, [pathname, show]);

  const go = (path: string) => { if (path !== pathname) history.pushState(null, '', path); };
  const open = (app: AppId, slug?: string) => {
    click();
    show(app, slug);
    setPanel(null);
    setMenu(null);
    if (routes[app]) go(`/${site.lang}${routes[app]}${slug ? `/${slug}` : ''}`);
  };
  const patch = (app: AppId, p: Partial<Win>) => setWins((list) => list.map((w) => (w.app === app ? { ...w, ...p } : w)));
  const close = (app: AppId) => {
    click();
    patch(app, { closing: true });
    setTimeout(() => setWins((list) => list.filter((w) => !(w.app === app && w.closing))), 190);
    if (fromPath(pathname)?.app === app) go(`/${site.lang}`);
  };
  const focus = (app: AppId) => setWins((list) => {
    const me = list.find((w) => w.app === app);
    return !me || me.z === top(list) - 1 ? list : list.map((w) => (w.app === app ? { ...w, z: top(list) } : w));
  });
  const toggle = (next: Exclude<Panel, null>) => { click(); setMenu(null); setPanel((p) => (p === next ? null : next)); };
  const endTour = () => { setTour(null); save('pf-toured', true); };
  const reset = () => { click(); setBoxes({}); setIcons({}); save('pf-widgets', {}); save('pf-icons', {}); set({ hidden: [] }); };

  const os: OS = {
    site, settings, set, open, close, memo, trash,
    setMemo: (v) => { setMemoState(v); save('pf-memo', v); },
    setTrash: (v) => { setTrashState(v); save('pf-trash', v); },
    notify: (app, title, body) => {
      const note = { id: Date.now(), app, title, body, at: Date.now() };
      setNotes((n) => [note, ...n]);
      if (!settings.focus) setBanner(note);
    },
    setLang: (lang) => { const parts = pathname.split('/'); parts[1] = lang; router.push(parts.join('/')); },
    gallery: () => open('settings', 'widgets'),
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPanel('spotlight'); }
      if (e.key !== 'Escape' || e.defaultPrevented || e.repeat) return;
      // gambar yang diperbesar ditutup oleh <dialog> sendiri
      if (document.querySelector('dialog[open]')) return;
      if (panel || menu) { setPanel(null); setMenu(null); return; }
      if (tour !== null) return endTour();
      const front = wins.filter((w) => !w.min && !w.closing).sort((a, b) => b.z - a.z)[0];
      if (front) close(front.app);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });

  const spot = usePresence(panel === 'spotlight' ? true : null);
  const control = usePresence(panel === 'control' ? true : null);
  const center = usePresence(panel === 'notes' ? true : null, 260);
  const launcher = usePresence(panel === 'apps' ? true : null);
  const bin = usePresence(panel === 'trash' ? true : null);
  const dropdown = usePresence(menu, 120);
  const guide = usePresence(tour);
  const toast = usePresence(banner, 260);
  const nowPlaying = usePresence(panel === 'player' ? true : null);

  const front = wins.filter((w) => !w.min && !w.closing).sort((a, b) => b.z - a.z)[0];
  const desktopIcons: { id: string; label: string; img: string; app: AppId }[] = [
    { id: 'projects', label: 'Projects', img: 'folder', app: 'finder' }, { id: 'cv', label: 'CV.pdf', img: 'pdf', app: 'cv' },
    { id: 'about', label: 'About Me', img: 'contacts', app: 'contacts' }, { id: 'blog', label: 'Blog', img: 'folder-documents', app: 'blog' },
  ];
  const visibleIds = (Object.keys(widgetSpecs) as WidgetId[]).filter((id) => !settings.hidden.includes(id));
  const auto = arrange(visibleIds, view.w);
  const nextWall = () => set({ wall: (settings.wall + 1) % walls.length });
  const dark = { label: 'Dark Mode', checked: settings.dark, run: () => set({ dark: !settings.dark }) };
  const tidy = { label: 'Clean Up Desktop', run: reset };
  const menus: Record<string, Item[]> = {
    [front ? apps[front.app].name : 'Finder']: [{ label: `About ${site.name}`, run: () => open('contacts') }, { label: 'System Settings…', run: () => open('settings') }],
    File: [{ label: 'New Terminal Window', run: () => open('terminal') }, { label: 'Open CV', run: () => open('cv') }, ...(front ? [{ label: 'Close Window', run: () => close(front.app) }] : [])],
    Edit: [{ label: 'Copy Page Link', run: () => { navigator.clipboard?.writeText(location.href); os.notify('safari', 'Link copied', location.href); } }, { label: 'Open Scratchpad', run: () => open('notes') }],
    View: [{ label: 'Edit Widgets…', run: os.gallery }, tidy, null, dark, { label: 'Auto-rotate Wallpaper', checked: settings.rotate, run: () => set({ rotate: !settings.rotate }) }, { label: 'Animate Wallpaper', checked: settings.animate, run: () => set({ animate: !settings.animate }) }],
    Go: [{ label: 'Projects', run: () => open('finder') }, { label: 'About Me', run: () => open('contacts') }, { label: 'CV.pdf', run: () => open('cv') }, { label: 'Writing Log', run: () => open('blog') }],
    Window: [{ label: 'Minimize', run: () => front && patch(front.app, { min: true }) }, { label: 'Zoom', run: () => front && patch(front.app, { max: !front.max }) }, null, ...wins.map((w) => ({ label: apps[w.app].name, checked: w.app === front?.app, run: () => open(w.app, w.slug) }))],
    Help: [{ label: 'Quick Start Guide', run: () => setTour(0) }, { label: 'Terminal Commands', run: () => open('terminal') }, { label: 'Contact…', run: () => open('mail') }],
  };
  const context: Item[] = [{ label: 'Edit Widgets…', run: os.gallery }, null, { label: 'Open Finder', run: () => open('finder') }, { label: 'Open Writing Log', run: () => open('blog') }, { label: 'New Terminal Window', run: () => open('terminal') }, null,
    { label: 'Change Wallpaper…', run: () => open('settings', 'wallpaper') }, { label: 'Next Wallpaper', run: nextWall }, dark, null, tidy];

  function dragIcon(e: React.PointerEvent<HTMLButtonElement>, id: string) {
    setSelected(id);
    if (mobile) return;
    const el = e.currentTarget.closest('li')!;
    const rect = el.getBoundingClientRect();
    startDrag(e, (dx, dy) => {
      if (Math.abs(dx) + Math.abs(dy) < 4) return;
      setIcons((all) => ({ ...all, [id]: { x: Math.max(0, rect.left + dx), y: Math.max(0, rect.top - 32 + dy) } }));
    }, (ev) => {
      // jatuhkan ke ikon Trash untuk menyembunyikan
      if (document.elementsFromPoint(ev.clientX, ev.clientY).some((n) => n.hasAttribute('data-trash'))) {
        os.setTrash([...trash, id]);
        setIcons(({ [id]: _, ...rest }) => rest);
      } else setIcons((all) => (save('pf-icons', all), all));
    });
  }

  const dockButton = (label: string, img: string, run: () => void, running = false, badge = 0, extra: object = {}) => (
    <li key={label} className="dock-item">
      <button type="button" aria-label={label} data-tip={label} onClick={run} {...extra} className="relative flex flex-col items-center">
        <img src={icon(img)} alt="" draggable={false} />
        {badge > 0 && <span className="badge">{badge}</span>}
        <span className={`mt-0.5 h-1 w-1 rounded-full ${running ? 'bg-current' : ''}`} />
      </button>
    </li>
  );
  const appDock = (id: AppId) => dockButton(apps[id].name, apps[id].icon, () => open(id, wins.find((w) => w.app === id)?.slug), wins.some((w) => w.app === id), id === 'mail' && !wins.some((w) => w.app === 'mail') ? 1 : 0);
  const wall = walls[settings.wall];

  if (!ready) return <div className="fixed inset-0 bg-[#10131f]" />;
  return (
    <OSContext.Provider value={os}>
    <PlayerProvider sound={settings.sound} link={settings.playlist}>
      <div
        className="fixed inset-0 select-none overflow-hidden text-fg"
        style={{ filter: settings.brightness < 100 ? `brightness(${settings.brightness}%)` : undefined }}
        onPointerDown={(e) => {
          const t = e.target as HTMLElement;
          if (!t.closest('[data-panel],[data-menubar],[data-dock]')) { setPanel(null); setMenu(null); }
          if (!t.closest('[data-icon]')) setSelected('');
        }}
        onContextMenu={(e) => {
          if ((e.target as HTMLElement).closest('.os-window,[data-widget],header,nav,[data-panel],input,textarea')) return;
          e.preventDefault();
          setMenu({ x: Math.min(e.clientX, view.w - 220), y: Math.min(e.clientY, view.h - 330), key: 'context', items: context });
        }}
      >
        <div aria-hidden className="absolute inset-0 bg-cover" style={{ backgroundImage: `url(/wallpapers/${wall[0]}${wall[2] ? '-poster' : ''}.webp)` }}>
          {settings.live && settings.animate ? <LiveWallpaper id={settings.live} /> : wall[2] && settings.animate && <video key={wall[0]} src={`/wallpapers/${wall[0]}.mp4`} autoPlay muted loop playsInline className="fade-in h-full w-full object-cover" />}
        </div>

        <header data-menubar className="relative z-[1000] flex h-8 items-center justify-between px-2 text-[13px] text-white [text-shadow:0_1px_2px_rgb(0_0_0/.45)]">
          <nav className="flex items-center">
            <img src="/brand-logo.svg" alt="" className="mx-2 h-5 w-5" />
            {Object.entries(menus).map(([key, items], i) => (
              <button key={key} type="button" className={`rounded px-2.5 py-0.5 ${i ? 'max-md:hidden' : 'font-bold'} ${menu?.key === key ? 'bg-white/25' : 'hover:bg-white/15'}`}
                onClick={(e) => { click(); setPanel(null); setMenu(menu?.key === key ? null : { x: e.currentTarget.offsetLeft, y: 32, key, items }); }}
                onPointerEnter={(e) => { if (menu && menu.key !== 'context') setMenu({ x: e.currentTarget.offsetLeft, y: 32, key, items }); }}>{key}</button>
            ))}
          </nav>
          <Island name={site.name} idle={front ? apps[front.app].name : 'Ready'} onClick={() => toggle('player')} />
          <div className="flex items-center gap-1">
            <span title="Battery" className="battery max-sm:hidden" />
            <span data-tour="controls" className="flex items-center gap-1">
              <button type="button" aria-label="Reset layout" title={site.lang === 'id' ? 'Rapikan layout' : 'Reset layout'} onClick={reset} className="bar-btn max-sm:hidden"><Glyph d={glyphs.tidy} /></button>
              <button type="button" aria-label="Quick Start Guide" title="Guide" onClick={() => { click(); setTour(tour === null ? 0 : null); }} className="bar-btn"><Glyph d={glyphs.help} /></button>
              <button type="button" aria-label="Spotlight Search" onClick={() => toggle('spotlight')} className="bar-btn"><Glyph d={glyphs.search} /></button>
              <button type="button" aria-label="Control Center" onClick={() => toggle('control')} className="bar-btn"><Glyph d={glyphs.control} /></button>
            </span>
            <button type="button" onClick={() => toggle('notes')} className="bar-btn whitespace-nowrap tabular-nums">{now?.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</button>
          </div>
        </header>

        <main className="relative h-[calc(100%-2rem)]">
          <h1 className="sr-only">{site.name} — {site.role}</h1>
          <div className={mobile ? 'h-full overflow-auto p-3 pb-28' : 'h-full'}>
            <div className={mobile ? 'grid grid-cols-2 gap-3' : ''}>
              {visibleIds.map((id) => {
                const { view: View, className } = widgetViews[id];
                return (
                  <Frame key={id} id={id} free={!mobile} box={boxes[id] ?? auto[id]} className={className}
                    onBox={(b) => setBoxes((all) => { const next = { ...all, [id]: b }; save('pf-widgets', next); return next; })}
                    onRemove={() => set({ hidden: [...settings.hidden, id] })}>
                    <View />
                  </Frame>
                );
              })}
            </div>
            <ul data-tour="icons" className={mobile ? 'mt-4 grid grid-cols-4' : 'absolute right-4 top-3 flex flex-col gap-3'}>
              {desktopIcons.filter((d) => !trash.includes(d.id)).map((d) => (
                <li key={d.id} style={!mobile && icons[d.id] ? { position: 'fixed', left: icons[d.id].x, top: icons[d.id].y + 32 } : undefined}>
                  <button type="button" data-icon onPointerDown={(e) => dragIcon(e, d.id)} onClick={() => mobile && open(d.app)} onDoubleClick={() => open(d.app)} onKeyDown={(e) => e.key === 'Enter' && open(d.app)} className="desk-icon" aria-pressed={selected === d.id}>
                    <img src={icon(d.img)} alt="" draggable={false} /><span>{d.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {wins.map((w, i) => (
            <Window key={w.app} win={w} index={i} mobile={mobile} title={apps[w.app].name} onFocus={() => focus(w.app)} onClose={() => close(w.app)}
              onMin={() => patch(w.app, { min: true })} onMax={() => patch(w.app, { max: !w.max })}>
              <AppView app={w.app} slug={w.slug} />
            </Window>
          ))}
        </main>

        {!wins.some((w) => w.max && !w.min && !w.closing) && (
          <nav data-dock aria-label="Dock" className="absolute inset-x-0 bottom-2 z-[900] flex justify-center px-2">
            <ul ref={magnifyDock} data-tour="dock" className="dock">
              {appDock('finder')}
              {dockButton('Apps', 'apps', () => toggle('apps'))}
              {(mobile ? (['safari', 'contacts', 'mail'] as AppId[]) : (['safari', 'contacts', 'blog', 'notes', 'terminal', 'mail', 'settings'] as AppId[])).map(appDock)}
              {wins.some((w) => w.app === 'cv') && appDock('cv')}
              {!mobile && site.repo && dockButton('Source Code', 'vscode', () => window.open(site.repo, '_blank', 'noopener'))}
              {!mobile && <li aria-hidden className="w-px self-stretch bg-white/40" />}
              {!mobile && dockButton('Trash', 'trash', () => toggle('trash'), false, trash.length, { 'data-trash': true })}
            </ul>
          </nav>
        )}

        {dropdown.value && (
          <ul data-panel role="menu" style={{ left: dropdown.value.x, top: dropdown.value.y }} className={`panel w-56 !rounded-lg !p-1 text-[13px] ${dropdown.closing ? 'pop-out' : 'pop-in'}`}>
            {dropdown.value.items.map((it, i) => it
              ? <li key={it.label}><button type="button" role="menuitem" onClick={() => { setMenu(null); click(); it.run(); }} className="flex w-full gap-1 rounded px-2 py-1 text-left hover:bg-[#0a84ff] hover:text-white"><span className="w-4">{it.checked ? '✓' : ''}</span>{it.label}</button></li>
              : <li key={i} role="separator" className="mx-2 my-1 border-t border-line" />)}
          </ul>
        )}
        {nowPlaying.value && <PlayerCard closing={nowPlaying.closing} onClose={() => setPanel(null)} onSafari={() => open('safari')} />}
        {spot.value && <Spotlight closing={spot.closing} onDone={() => setPanel(null)} />}
        {control.value && <Control closing={control.closing} />}
        {center.value && <Notifications items={notes} onClear={() => setNotes([])} closing={center.closing} />}
        {launcher.value && <Launcher closing={launcher.closing} onDone={() => setPanel(null)} />}
        {bin.value && (
          <div data-panel className={`panel bottom-24 right-4 w-64 text-sm ${bin.closing ? 'pop-out' : 'pop-in'}`}>
            <p className="font-bold">Trash</p>
            {desktopIcons.filter((d) => trash.includes(d.id)).map((d) => <p key={d.id} className="flex justify-between py-1">{d.label}<button type="button" onClick={() => os.setTrash(trash.filter((x) => x !== d.id))} className="text-[#0a84ff]">Put Back</button></p>)}
            {!trash.length && <p className="py-3 opacity-60">Trash is empty. Drag a desktop icon onto it.</p>}
          </div>
        )}
        {guide.value !== null && <Tour step={guide.value} setStep={setTour} onDone={endTour} closing={guide.closing} />}
        {toast.value && (
          <button data-panel type="button" onClick={() => { setBanner(null); open(toast.value!.app); }} className={`panel right-3 top-10 w-72 text-left text-sm ${toast.closing ? 'slide-out' : 'slide-in'}`}>
            <b>{toast.value.title}</b><br />{toast.value.body}
          </button>
        )}
      </div>
    </PlayerProvider>
    </OSContext.Provider>
  );
}
