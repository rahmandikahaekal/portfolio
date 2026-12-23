'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons';
import { clock, SeekBar, tracks, usePlayer } from './player';
import { youtubeSource } from './youtube';
import { icon } from './data';
import { useNow } from './hooks';
import { useOS, widgetSpecs, type Box, type WidgetId } from './state';
import { startDrag } from './hooks';

export function Frame({ id, box, free, onBox, onRemove, children, className = '' }: {
  id: WidgetId; box: Box; free: boolean; onBox: (b: Box) => void; onRemove: () => void; children: ReactNode; className?: string;
}) {
  const [active, setActive] = useState(false);
  const moved = useRef(false);
  const drag = (e: React.PointerEvent) => {
    moved.current = false;
    const t = e.target as HTMLElement;
    if (!free || (t.closest('button,a,input,textarea') && !t.closest('[data-drag]'))) return;
    setActive(true);
    startDrag(e, (dx, dy) => {
      if (Math.abs(dx) + Math.abs(dy) < 4) return;
      moved.current = true;
      onBox({ ...box, x: Math.max(0, box.x + dx), y: Math.max(0, box.y + dy) });
    }, () => setActive(false));
  };
  const resize = (e: React.PointerEvent) => {
    e.stopPropagation();
    const s = widgetSpecs[id];
    startDrag(e, (dx, dy) => onBox({ ...box, w: Math.min(s.w * 2, Math.max(s.w, box.w + dx)), h: Math.min(s.h * 2, Math.max(s.h - 20, box.h + dy)) }));
  };
  return (
    <div
      data-widget
      onPointerDown={drag}
      onClickCapture={(e) => moved.current && e.stopPropagation()}
      style={free ? { position: 'absolute', left: box.x, top: box.y, width: box.w, height: Math.max(box.h, widgetSpecs[id].h - 20), zIndex: active ? 20 : 1 } : { minHeight: box.h }}
      className={`widget group ${active ? 'widget-drag' : ''} ${free ? '' : box.w > 300 ? 'col-span-2' : ''}`}
    >
      <div className={`h-full overflow-hidden rounded-[inherit] ${className}`}>{children}</div>
      <button type="button" aria-label={`Remove ${widgetSpecs[id].name}`} onClick={onRemove} className="widget-remove">−</button>
      {free && <span aria-hidden onPointerDown={resize} className="grip opacity-30 group-hover:opacity-70" />}
    </div>
  );
}

const levels = ['#21262d', '#0e4429', '#006d32', '#26a641', '#39d353'];
function Github() {
  const { site } = useOS();
  const [year, setYear] = useState(false);
  const [hover, setHover] = useState<{ date: string; level: number } | null>(null);
  const data = site.contributions;
  if (!data) return <p className="p-3 text-xs">GitHub data unavailable.</p>;
  const offset = new Date(`${data.days[0].date}T00:00:00Z`).getUTCDay();
  const cells = [...Array(offset).fill(null), ...data.days] as (typeof data.days[number] | null)[];
  const shown = year ? cells : cells.slice(Math.max(0, Math.ceil(cells.length / 7) - 26) * 7);
  let streak = 0;
  for (let i = data.days.length - 1; i >= 0; i--) {
    if (data.days[i].level > 0) streak++;
    else if (i < data.days.length - 1) break;
  }
  return (
    <div className="flex h-full flex-col p-3 text-white">
      <div className="flex items-center justify-between gap-2 text-[11px] text-white/70">
        <span className="truncate">@{site.githubUser}</span>
        <span className="seg">{[false, true].map((y) => <button key={String(y)} type="button" aria-pressed={year === y} onClick={() => setYear(y)}>{y ? '1Y' : '6M'}</button>)}</span>
      </div>
      <p className="mt-1 flex items-baseline justify-between">
        <span><b className="text-2xl tabular-nums">{data.total}</b> <span className="text-[10px] text-white/60">in 1 yr</span></span>
        <span className="text-[11px] text-[#3fb950]">{streak}d streak</span>
      </p>
      <div onPointerLeave={() => setHover(null)} className="mt-2 grid min-h-0 flex-1 grid-flow-col grid-rows-7 content-start justify-between gap-px">
        {shown.map((d, i) => <span key={i} onPointerEnter={() => setHover(d)} style={{ background: levels[d?.level ?? 0] }} className={`rounded-[2px] ${year ? 'h-[5px] w-[2px]' : 'h-[8px] w-[5px]'}`} />)}
      </div>
      <p className="truncate text-[10px] text-white/55">{hover ? `${hover.date} · activity ${hover.level}/4` : 'Hover a day'}</p>
    </div>
  );
}

const sky = (c: number) => (c === 0 ? ['☀️', 'Clear'] : c <= 3 ? ['⛅', 'Partly Cloudy'] : c <= 48 ? ['🌫️', 'Fog'] : c <= 67 ? ['🌧️', 'Rain'] : c <= 86 ? ['🌦️', 'Showers'] : ['⛈️', 'Storm']);
type Forecast = { temp: number; code: number; hours: { h: string; temp: number; code: number }[] };
function Weather() {
  const { site: { city } } = useOS();
  const [data, setData] = useState<Forecast | null>();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code&hourly=temperature_2m,weather_code&forecast_hours=4&timezone=${encodeURIComponent(city.tz)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => setData({
        temp: j.current.temperature_2m, code: j.current.weather_code,
        hours: j.hourly.time.map((t: string, i: number) => ({ h: t.slice(11, 13), temp: j.hourly.temperature_2m[i], code: j.hourly.weather_code[i] })),
      }))
      .catch(() => setData(null));
  }, [city, tick]);
  return (
    <div className="flex h-full flex-col justify-between p-3 text-white">
      <button type="button" aria-label="Refresh weather" onClick={() => setTick(tick + 1)} className="self-end text-xs opacity-60 hover:opacity-100">⟳</button>
      {!data ? <p className="text-sm">{city.name}<br />{data === null ? 'Unavailable' : 'Loading…'}</p> : (
        <>
          <div className="text-center">
            <p className="text-4xl font-light">{Math.round(data.temp)}° <span className="text-3xl">{sky(data.code)[0]}</span></p>
            <p className="text-[11px]">{sky(data.code)[1]} • {city.name}</p>
          </div>
          <div className="flex justify-between border-t border-white/25 pt-2 text-center text-[10px]">
            {data.hours.map((h, i) => <span key={h.h} className={`rounded-lg px-1.5 py-1 ${i === 0 ? 'bg-white/20' : ''}`}>{i ? `${h.h}:00` : 'Now'}<br />{sky(h.code)[0]}<br />{Math.round(h.temp)}°</span>)}
          </div>
        </>
      )}
    </div>
  );
}

function Clock() {
  const { site: { city } } = useOS();
  const now = useNow();
  const [digital, setDigital] = useState(false);
  const parts = now ? new Intl.DateTimeFormat('en-GB', { timeZone: city.tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(now) : '00:00:00';
  const [hh, mm, ss] = parts.split(':').map(Number);
  const hand = (deg: number, len: number, width: number, color = '#fff') => <line x1="50" y1="50" x2="50" y2={50 - len} stroke={color} strokeWidth={width} strokeLinecap="round" transform={`rotate(${deg} 50 50)`} />;
  return (
    <button type="button" data-drag onClick={() => setDigital(!digital)} title="Analog / digital" className="grid h-full w-full place-items-center p-2 text-white">
      {digital ? (
        <span><b className="block font-mono text-3xl">{parts.slice(0, 5)}</b><span className="text-xs text-white/60">{city.name} · {city.tzLabel}</span></span>
      ) : (
        <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label={`${city.name} ${parts}`}>
          <circle cx="50" cy="50" r="48" fill="#0b0b0d" />
          {Array.from({ length: 60 }, (_, i) => <line key={i} x1="50" y1="4" x2="50" y2={i % 5 ? 6 : 9} stroke="#fff" strokeOpacity={i % 5 ? 0.35 : 1} transform={`rotate(${i * 6} 50 50)`} />)}
          {Array.from({ length: 12 }, (_, i) => <text key={i} x={(50 + 34 * Math.sin(((i + 1) * Math.PI) / 6)).toFixed(2)} y={(53 - 34 * Math.cos(((i + 1) * Math.PI) / 6)).toFixed(2)} textAnchor="middle" fontSize="8" fontWeight="600" fill="#fff">{i + 1}</text>)}
          <text x="50" y="34" textAnchor="middle" fontSize="5" fill="#999">{city.short}</text>
          <text x="50" y="70" textAnchor="middle" fontSize="5" fill="#999">{city.tzLabel}</text>
          {hand(((hh % 12) + mm / 60) * 30, 22, 3)}
          {hand((mm + ss / 60) * 6, 32, 2)}
          {hand(ss * 6, 36, 0.8, '#ff9f0a')}
          <circle cx="50" cy="50" r="2.5" fill="#ff9f0a" />
        </svg>
      )}
    </button>
  );
}

function Profile() {
  const { site, open } = useOS();
  return (
    <div className="relative h-full text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {site.photo && <img src={site.photo} alt={site.name} draggable={false} className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" />}
      <div className="relative flex h-full flex-col justify-end bg-gradient-to-t from-black/90 via-black/25 p-3">
        {site.showBadge && <span title={site.badge} className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px]"><span className="text-[#39d353]">●</span> Open</span>}
        <p className="text-[13px] font-bold leading-tight">{site.name}</p>
        <p className="truncate text-[10px] text-white/70">{site.role}</p>
        <div className="mt-2 flex gap-2 text-[11px]">
          <button type="button" onClick={() => open('contacts')} className="chip flex-1">Bio ↗</button>
          {site.github && <a href={site.github} target="_blank" rel="noopener noreferrer" className="chip flex-1 text-center">GitHub ↗</a>}
        </div>
      </div>
    </div>
  );
}

function LoopPlayer({ onPlaylist }: { onPlaylist: () => void }) {
  const { open } = useOS();
  const { i, track, playing, setPlaying, time, volume, setVolume, muted, setMuted, shuffle, setShuffle, repeat, setRepeat, skip, pick } = usePlayer();
  const [video, setVideo] = useState(false);
  const [tab, setTab] = useState<'now' | 'recent'>('now');
  return (
    <div style={{ background: `linear-gradient(135deg, ${track.color}, #111422)` }} className="relative flex h-full flex-col overflow-hidden p-3.5 text-white transition-colors">
      {video && tab === 'now' && (
        <>
          <video key={track.video} src={`/wallpapers/${track.video}.mp4`} autoPlay muted loop playsInline className="fade-in absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-black/45" />
        </>
      )}
      <div className="relative flex items-center justify-between">
        <span className="seg">{(['now', 'recent'] as const).map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className="capitalize">{t}</button>)}</span>
        <span className="flex gap-1">
          <button type="button" aria-pressed={video} onClick={() => setVideo(!video)} className={`pill gap-1.5 px-2.5 ${video ? '!bg-white !text-black' : ''}`}><Icon name="video" />Video</button>
          <button type="button" aria-label="YouTube playlist" title="YouTube playlist" onClick={onPlaylist} className="pill w-6 justify-center"><Icon name="list" /></button>
          <button type="button" aria-label="Open Safari" onClick={() => open('safari')} className="pill w-6 justify-center text-[#4da3ff]"><Icon name="compass" /></button>
        </span>
      </div>
      {tab === 'recent' ? (
        <ul className="relative mt-3 grid grid-cols-4 gap-2.5">
          {tracks.map((t, n) => (
            <li key={t.id} className="min-w-0">
              <button type="button" onClick={() => { pick(n); setTab('now'); }} className="group/cover block w-full text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.art} alt="" draggable={false} className={`aspect-square w-full rounded-xl object-cover transition-transform group-hover/cover:scale-105 ${n === i ? 'ring-2 ring-white/80' : ''}`} />
                <span className="mt-1.5 block truncate text-[11px] font-bold">{t.title}</span>
                <span className="block truncate text-[10px] text-white/55">{t.mood}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <div className="relative mt-2.5 flex items-center gap-3">
            <button type="button" aria-label={playing ? 'Pause cover' : 'Play cover'} onClick={() => setPlaying(!playing)} className="group/art relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={track.art} alt="" draggable={false} className="h-full w-full object-cover" />
              <span className="absolute inset-0 m-auto grid h-8 w-8 place-items-center rounded-full bg-white/90 text-black transition-transform group-hover/art:scale-110"><Icon name={playing ? 'pause' : 'play'} filled /></span>
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold leading-tight">{track.title}</p>
              <p className="text-xs text-white/55">{track.mood}</p>
              <div className="mt-2 flex items-center gap-1.5">
                <button type="button" aria-label="Previous" onClick={() => skip(-1)} className="round h-7 w-7"><Icon name="prev" filled /></button>
                <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-black transition-transform active:scale-90"><Icon name={playing ? 'pause' : 'play'} size={16} filled /></button>
                <button type="button" aria-label="Next" onClick={() => skip(1)} className="round h-7 w-7"><Icon name="next" filled /></button>
                <span className="ml-auto flex items-center gap-1.5 text-white/70">
                  <button type="button" aria-label="Mute" aria-pressed={muted} onClick={() => setMuted(!muted)}><Icon name={muted ? 'mute' : 'volume'} /></button>
                  <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} aria-label="Volume" style={{ '--fill': `${volume * 100}%` } as React.CSSProperties} className="slim w-11" />
                  <button type="button" aria-label="Shuffle" aria-pressed={shuffle} onClick={() => setShuffle(!shuffle)} className={shuffle ? 'text-[#39d353]' : ''}><Icon name="shuffle" /></button>
                  <button type="button" aria-label="Repeat" aria-pressed={repeat} onClick={() => setRepeat(!repeat)} className={repeat ? 'text-[#39d353]' : ''}><Icon name="repeat" /></button>
                </span>
              </div>
            </div>
          </div>
          <SeekBar className="relative mt-auto w-full" />
          <p className="relative mt-1 flex justify-between text-[10px] tabular-nums text-white/55"><span>{clock(time.at)}</span><span>{clock(time.len)}</span></p>
        </>
      )}
    </div>
  );
}

function TubePlayer({ onPlaylist }: { onPlaylist: () => void }) {
  const { mount, link, source, error, track, playing, setPlaying, time, volume, setVolume, muted, setMuted, shuffle, setShuffle, repeat, setRepeat, skip } = usePlayer();
  const url = source?.list ? `https://www.youtube.com/playlist?list=${source.list}` : link;
  return (
    <div style={{ background: 'linear-gradient(135deg, #3a0d12, #111422)' }} className="flex h-full gap-3 p-1.5 text-white">
      {/* aturan YouTube: pemutar harus terlihat, minimal 200x200 */}
      <div ref={mount} className="h-full min-h-[200px] w-[200px] shrink-0 overflow-hidden rounded-[14px] bg-black" />
      <div className="flex min-w-0 flex-1 flex-col py-1.5 pr-1.5">
        <div className="flex justify-end gap-1">
          <button type="button" aria-label="Change playlist" title="Change playlist" onClick={onPlaylist} className="pill w-6 justify-center"><Icon name="list" /></button>
          <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open on YouTube" className="pill w-6 justify-center"><Icon name="external" size={11} /></a>
        </div>
        <p className="mt-1.5 line-clamp-2 text-[13px] font-bold leading-tight">{track.title}</p>
        <p title={error || track.mood} className={`text-[11px] text-white/55 ${error ? 'line-clamp-3 leading-tight text-[#ffb4ac]' : 'truncate'}`}>{error || track.mood}</p>
        <div className="mt-auto flex items-center justify-center gap-2">
          <button type="button" aria-label="Previous" onClick={() => skip(-1)} className="round h-7 w-7"><Icon name="prev" filled /></button>
          <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-black transition-transform active:scale-90"><Icon name={playing ? 'pause' : 'play'} size={16} filled /></button>
          <button type="button" aria-label="Next" onClick={() => skip(1)} className="round h-7 w-7"><Icon name="next" filled /></button>
        </div>
        <div className="mt-2 flex items-center justify-center gap-2 text-white/70">
          <button type="button" aria-label="Mute" aria-pressed={muted} onClick={() => setMuted(!muted)}><Icon name={muted ? 'mute' : 'volume'} /></button>
          <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} aria-label="Volume" style={{ '--fill': `${volume * 100}%` } as React.CSSProperties} className="slim w-14" />
          <button type="button" aria-label="Shuffle" aria-pressed={shuffle} onClick={() => setShuffle(!shuffle)} className={shuffle ? 'text-[#39d353]' : ''}><Icon name="shuffle" /></button>
          <button type="button" aria-label="Repeat" aria-pressed={repeat} onClick={() => setRepeat(!repeat)} className={repeat ? 'text-[#39d353]' : ''}><Icon name="repeat" /></button>
        </div>
        <SeekBar className="mt-2 w-full" />
        <p className="flex justify-between text-[10px] tabular-nums text-white/55"><span>{clock(time.at)}</span><span>{clock(time.len)}</span></p>
      </div>
    </div>
  );
}

function PlaylistForm({ onDone }: { onDone: () => void }) {
  const { set } = useOS();
  const { link } = usePlayer();
  const [value, setValue] = useState(link);
  const [bad, setBad] = useState(false);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!youtubeSource(value)) return setBad(true);
        set({ playlist: value.trim() });
        onDone();
      }}
      style={{ background: 'linear-gradient(135deg, #3a0d12, #111422)' }}
      className="pop-in flex h-full flex-col justify-center gap-2.5 p-4 text-white"
    >
      <p className="text-[13px] font-bold">YouTube playlist</p>
      <input autoFocus value={value} onChange={(e) => { setValue(e.target.value); setBad(false); }} placeholder="Paste a playlist or video link" aria-label="Playlist link" className="field !border-white/20" />
      <p role="status" className="text-[11px] text-white/55">{bad ? 'That is not a YouTube link.' : 'Use a public or unlisted playlist.'}</p>
      <div className="flex justify-end gap-1.5">
        {link && <button type="button" onClick={() => { set({ playlist: '' }); onDone(); }} className="pill mr-auto px-3">Use built-in loops</button>}
        <button type="button" onClick={onDone} className="pill px-3">Cancel</button>
        <button type="submit" className="btn-primary">Save</button>
      </div>
    </form>
  );
}

function Music() {
  const { source } = usePlayer();
  const [editing, setEditing] = useState(false);
  const edit = () => setEditing(true);
  // pemutar tetap terpasang saat form dibuka supaya lagu tidak terputus
  return (
    <div className="relative h-full">
      {source ? <TubePlayer onPlaylist={edit} /> : <LoopPlayer onPlaylist={edit} />}
      {editing && <div className="absolute inset-0 z-10"><PlaylistForm onDone={() => setEditing(false)} /></div>}
    </div>
  );
}

function Pinned() {
  const { site, open } = useOS();
  const featured = site.projects.filter((p) => p.featured);
  return (
    <div className="h-full p-3">
      <p className="flex items-center justify-between text-[13px] font-semibold">
        <span className="flex items-center gap-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={icon('folder')} alt="" className="h-4 w-4" />Pinned Work
        </span>
        <button type="button" onClick={() => open('finder')} className="text-xs text-[#0a7cff]">All {site.projects.length} ↗</button>
      </p>
      <ul className="mt-1">
        {(featured.length ? featured : site.projects).slice(0, 3).map((p) => (
          <li key={p.slug}>
            <button type="button" onClick={() => open('finder', p.slug)} className="row group/row flex w-full items-center gap-3 text-left">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#0a7cff] text-[11px] font-bold text-white">{p.title.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold group-hover/row:text-[#0a7cff]">{p.title}</span><span className="text-[11px] opacity-60">{p.role}</span></span>
              <span className="text-[11px] opacity-60 group-hover/row:text-[#0a7cff] group-hover/row:opacity-100">{p.year} ↗</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Memo() {
  const { memo, setMemo, open } = useOS();
  return (
    <div className="flex h-full flex-col text-[#2b2b2b]">
      <p className="flex shrink-0 items-center justify-between border-b border-dashed border-white/80 bg-gradient-to-b from-[#fbcf45] to-[#f1b82b] px-3.5 py-2 text-[13px] font-bold">
        Quick Memo
        <button type="button" onClick={() => open('notes')} className="rounded-full bg-black/10 px-2.5 py-0.5 text-[11px] font-semibold hover:bg-black/20">Notes ↗</button>
      </p>
      <textarea value={memo} onChange={(e) => setMemo(e.target.value)} aria-label="Quick Memo" className="ruled mx-0 mt-1.5 min-h-0 flex-1 resize-none bg-transparent px-3.5 text-[13px] outline-none" />
      <p className="flex shrink-0 items-center justify-between px-3.5 pb-2.5 pt-1 text-[10px] text-black/45">
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#28a745]" />Synced with Notes</span>
        <span>{memo.length} chars</span>
      </p>
    </div>
  );
}

const prayers = [['Fajr', 'Subuh'], ['Dhuhr', 'Dzuhur'], ['Asr', 'Ashar'], ['Maghrib', 'Maghrib'], ['Isha', 'Isya']] as const;
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** Tanggal dan jam sekarang di zona waktu kota, bukan zona waktu pengunjung. */
function cityNow(now: Date, timeZone: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map((x) => [x.type, x.value]));
  return { year: Number(p.year), month: Number(p.month) - 1, day: Number(p.day), date: `${p.day}-${p.month}-${p.year}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

function Prayer() {
  const { site: { city, lang } } = useOS();
  const now = useNow(5000);
  const today = now && cityNow(now, city.tz);
  const date = today?.date;
  const [data, setData] = useState<{ times: Record<string, string>; hijri: string } | null>();
  useEffect(() => {
    if (!date) return;
    // method 20 = Kementerian Agama RI
    fetch(`https://api.aladhan.com/v1/timings/${date}?latitude=${city.lat}&longitude=${city.lon}&method=20&timezonestring=${encodeURIComponent(city.tz)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(({ data: d }) => setData({ times: d.timings, hijri: `${d.date.hijri.day} ${d.date.hijri.month.en} ${d.date.hijri.year}` }))
      .catch(() => setData(null));
  }, [city, date]);
  const id = lang === 'id';
  const next = data && today ? prayers.find(([key]) => minutes(data.times[key]) > today.minutes) ?? prayers[0] : null;
  // setelah Isya, hitung mundur ke Subuh besok
  const left = next && data && today ? (minutes(data.times[next[0]]) - today.minutes + 1440) % 1440 : 0;
  return (
    <div className="flex h-full flex-col p-3 text-white">
      <p className="flex items-baseline justify-between gap-2 text-[11px]">
        <b>{id ? 'Jadwal Sholat' : 'Prayer Times'}</b><span className="text-white/65">{city.name}</span>
      </p>
      {!data || !next ? <p className="m-auto text-xs text-white/70">{data === null ? (id ? 'Tidak tersedia' : 'Unavailable') : (id ? 'Memuat…' : 'Loading…')}</p> : (
        <>
          <p className="mt-0.5 truncate text-[10px] text-[#ffe08a]">{next[id ? 1 : 0]} {id ? 'dalam' : 'in'} {left >= 60 && `${Math.floor(left / 60)}${id ? 'j' : 'h'} `}{left % 60}m</p>
          <ul className="my-auto text-xs tabular-nums">
            {prayers.map((p) => <li key={p[0]} aria-current={p === next || undefined} className={`flex justify-between rounded-md px-1.5 py-[2px] ${p === next ? 'bg-white/20 font-bold' : 'text-white/85'}`}><span>{p[id ? 1 : 0]}</span><span>{data.times[p[0]]}</span></li>)}
          </ul>
          <p className="truncate text-[10px] text-white/55">{data.hijri} H · {city.tzLabel}</p>
        </>
      )}
    </div>
  );
}

function Calendar() {
  const { site: { city, lang } } = useOS();
  const now = useNow(30_000);
  const [offset, setOffset] = useState(0);
  if (!now) return null;
  const locale = lang === 'id' ? 'id-ID' : 'en-GB';
  const today = cityNow(now, city.tz);
  const first = new Date(Date.UTC(today.year, today.month + offset, 1));
  const days = new Date(Date.UTC(today.year, today.month + offset + 1, 0)).getUTCDate();
  // 4 Januari 1970 jatuh pada hari Minggu
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(1970, 0, 4 + i)).toLocaleDateString(locale, { weekday: 'narrow', timeZone: 'UTC' }));
  return (
    <div className="flex h-full flex-col p-2.5 text-[#1d1d1f]">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => setOffset(0)} title={lang === 'id' ? 'Kembali ke hari ini' : 'Back to today'} className="text-[11px] font-bold uppercase text-[#e0352b]">{first.toLocaleDateString(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' })}</button>
        <span className="flex gap-1 text-sm leading-none">
          {[-1, 1].map((step) => <button key={step} type="button" aria-label={step < 0 ? 'Previous month' : 'Next month'} onClick={() => setOffset(offset + step)} className="h-5 w-5 rounded-full hover:bg-black/10">{step < 0 ? '‹' : '›'}</button>)}
        </span>
      </div>
      <div className="mt-1 grid min-h-0 flex-1 grid-cols-7 content-between justify-items-center text-[10px] tabular-nums">
        {weekdays.map((d, i) => <span key={i} className={`font-semibold ${i ? 'text-black/45' : 'text-[#e0352b]'}`}>{d}</span>)}
        {Array.from({ length: first.getUTCDay() }, (_, i) => <span key={`gap${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const current = !offset && i + 1 === today.day;
          return <span key={i} aria-current={current ? 'date' : undefined} className={`grid h-[18px] w-[18px] place-items-center rounded-full ${current ? 'bg-[#e0352b] font-bold text-white' : (first.getUTCDay() + i) % 7 ? '' : 'text-[#e0352b]'}`}>{i + 1}</span>;
        })}
      </div>
    </div>
  );
}

export const widgetViews: Record<WidgetId, { view: () => ReactNode; className: string }> = {
  github: { view: Github, className: 'bg-[#0d1117]' },
  weather: { view: Weather, className: 'bg-gradient-to-b from-[#2456b3] to-[#57a0e0]' },
  clock: { view: Clock, className: 'bg-[#1c1c20]' },
  profile: { view: Profile, className: 'bg-[#2a1114]' },
  music: { view: Music, className: '' },
  pinned: { view: Pinned, className: 'glass' },
  memo: { view: Memo, className: 'bg-[#fdfbf4]' },
  prayer: { view: Prayer, className: 'bg-gradient-to-b from-[#0b3b36] to-[#14705c]' },
  calendar: { view: Calendar, className: 'bg-white' },
};
