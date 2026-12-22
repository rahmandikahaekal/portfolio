'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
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
      style={free ? { position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, zIndex: active ? 20 : 1 } : { minHeight: box.h }}
      className={`widget group ${active ? 'widget-drag' : ''} ${free ? '' : box.w > 300 ? 'col-span-2' : ''}`}
    >
      <div className={`h-full overflow-hidden rounded-[inherit] ${className}`}>{children}</div>
      <button type="button" aria-label={`Remove ${widgetSpecs[id].name}`} onClick={onRemove} className="widget-remove">−</button>
      {free && <span aria-hidden onPointerDown={resize} className="grip opacity-0 group-hover:opacity-60" />}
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

export const tracks = [
  { id: 'night-build', title: 'Night Build', color: '#312e81' }, { id: 'morning-commit', title: 'Morning Commit', color: '#7c2d12' },
  { id: 'deploy-day', title: 'Deploy Day', color: '#064e3b' }, { id: 'rubber-duck', title: 'Rubber Duck', color: '#701a4f' },
];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function Music() {
  const { settings } = useOS();
  const player = useRef<HTMLAudioElement>(null);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState({ at: 0, len: 24 });
  const [volume, setVolume] = useState(0.6);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [tab, setTab] = useState<'now' | 'recent'>('now');
  const track = tracks[i];
  useEffect(() => {
    const a = player.current!;
    a.volume = volume;
    a.muted = !settings.sound;
  }, [volume, settings.sound, i]);
  useEffect(() => {
    if (playing) player.current!.play().catch(() => setPlaying(false));
    else player.current!.pause();
  }, [playing, i]);
  const skip = (d: number) => setI(shuffle ? (i + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length : (i + d + tracks.length) % tracks.length);
  const pick = (n: number) => { setI(n); setPlaying(true); setTab('now'); };
  return (
    <div style={{ background: `linear-gradient(135deg, ${track.color}, #101018)` }} className="flex h-full flex-col p-3 text-white transition-colors">
      <audio ref={player} src={`/audio/${track.id}.m4a`} loop={repeat} onEnded={() => skip(1)} onTimeUpdate={(e) => setTime({ at: e.currentTarget.currentTime, len: e.currentTarget.duration || 24 })} />
      <span className="seg self-start">{(['now', 'recent'] as const).map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className="capitalize">{t}</button>)}</span>
      {tab === 'recent' ? (
        <ul className="mt-2 min-h-0 flex-1 overflow-auto">{tracks.map((t, n) => <li key={t.id}><button type="button" onClick={() => pick(n)} className="row w-full text-left text-sm">{n === i ? '♪ ' : ''}{t.title}</button></li>)}</ul>
      ) : (
        <>
          <div className="mt-2 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/images/tracks/${track.id}.svg`} alt="" className={`h-16 w-16 rounded-xl ${playing ? 'disc' : ''}`} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{track.title}</p>
              <p className="text-xs text-white/60">Original loop</p>
              <div className="mt-1 flex items-center gap-2 text-sm">
                <button type="button" aria-label="Previous" onClick={() => skip(-1)}>⏮</button>
                <button type="button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)} className="grid h-8 w-8 place-items-center rounded-full bg-white text-black">{playing ? '❚❚' : '▶'}</button>
                <button type="button" aria-label="Next" onClick={() => skip(1)}>⏭</button>
                <button type="button" aria-label="Shuffle" aria-pressed={shuffle} onClick={() => setShuffle(!shuffle)} className={shuffle ? 'text-[#39d353]' : 'opacity-60'}>⤨</button>
                <button type="button" aria-label="Repeat" aria-pressed={repeat} onClick={() => setRepeat(!repeat)} className={repeat ? 'text-[#39d353]' : 'opacity-60'}>↻</button>
                <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} aria-label="Volume" className="ml-auto w-16 accent-white" />
              </div>
            </div>
          </div>
          <input type="range" min={0} max={time.len} step={0.1} value={time.at} onChange={(e) => (player.current!.currentTime = Number(e.target.value))} aria-label="Seek" className="mt-auto w-full accent-white" />
          <p className="flex justify-between text-[10px] text-white/60"><span>{clock(time.at)}</span><span>{clock(time.len)}</span></p>
        </>
      )}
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
      <p className="flex justify-between bg-gradient-to-b from-[#ffd84a] to-[#f4b92c] px-3 py-2 text-[13px] font-bold">Quick Memo<button type="button" onClick={() => open('notes')} className="rounded-full bg-black/10 px-2 text-[11px]">Notes ↗</button></p>
      <textarea value={memo} onChange={(e) => setMemo(e.target.value)} aria-label="Quick Memo" className="ruled min-h-0 flex-1 resize-none bg-transparent px-3 text-[13px] outline-none" />
      <p className="flex justify-between px-3 pb-2 text-[10px] text-black/50"><span><span className="text-[#28a745]">●</span> Synced with Notes</span><span>{memo.length} chars</span></p>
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
};
