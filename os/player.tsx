'use client';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from './icons';
import { loadYouTube, youtubeSource, youtubeThumb, type YTEvent, type YTPlayer } from './youtube';

export const cover = (id: string) => `/images/tracks/${id}.svg`;
export const tracks = [
  { id: 'night-build', title: 'Night Build', mood: 'Lo-fi focus', color: '#2b2760', video: 'aurora' },
  { id: 'morning-commit', title: 'Morning Commit', mood: 'Warm start', color: '#6b2a14', video: 'silk-gold' },
  { id: 'deploy-day', title: 'Deploy Day', mood: 'Upbeat', color: '#0b4a3a', video: 'lagoon' },
  { id: 'rubber-duck', title: 'Rubber Duck', mood: 'Playful', color: '#5a1a46', video: 'prism' },
].map((t) => ({ ...t, art: cover(t.id) }));
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function useProvidePlayer(sound: boolean, link: string) {
  const audio = useRef<HTMLAudioElement>(null);
  const yt = useRef<YTPlayer | null>(null);
  const source = useMemo(() => youtubeSource(link), [link]);
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [info, setInfo] = useState({ id: '', title: '', author: '' });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState({ at: 0, len: 24 });
  const [volume, setVolume] = useState(0.6);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const silent = muted || !sound;
  const loop = useRef(repeat);
  loop.current = repeat;

  // pemutar YouTube hidup selama widget musik tampil
  useEffect(() => {
    setPlaying(false);
    setReady(false);
    setError('');
    setInfo({ id: '', title: '', author: '' });
    setTime({ at: 0, len: 0 });
    if (!source || !host) return;
    let dead = false;
    let player: YTPlayer | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    let blocked = false;
    let failed = 0;
    loadYouTube().then((YT) => {
      if (dead) return;
      const target = document.createElement('div');
      host.replaceChildren(target);
      const read = (p: YTPlayer) => {
        const data = p.getVideoData();
        if (data?.video_id) setInfo({ id: data.video_id, title: data.title, author: data.author });
        setTime({ at: p.getCurrentTime() || 0, len: p.getDuration() || 0 });
      };
      player = new YT.Player(target, {
        width: '100%',
        height: '100%',
        host: 'https://www.youtube-nocookie.com',
        // kunci videoId tidak boleh ada kalau yang diputar playlist
        ...(source.list ? {} : { videoId: source.video }),
        playerVars: { playsinline: 1, rel: 0, ...(source.list ? { listType: 'playlist', list: source.list } : {}) },
        events: {
          onReady: (e: YTEvent) => {
            yt.current = e.target;
            setReady(true);
            read(e.target);
            timer = setInterval(() => read(e.target), 500);
          },
          onStateChange: (e: YTEvent) => {
            setPlaying(e.data === 1 || e.data === 3);
            if (e.data === 1 && !blocked) setError('');
            if (e.data === 0 && loop.current && !source.list) e.target.playVideo();
          },
          onError: (e: YTEvent) => {
            const queue = e.target.getPlaylist();
            if (!source.list || queue?.length) {
              if (queue?.length && failed++ < queue.length) return e.target.nextVideo();
              return setError('This video cannot be played outside YouTube.');
            }
            // playlist-nya sendiri yang menolak: ambil daftar videonya lalu putar satu per satu
            blocked = true;
            const target = e.target;
            setError('Loading playlist…');
            fetch(`/api/playlist?list=${source.list}`)
              .then((r) => r.json())
              .then(({ ids }: { ids: string[] }) => {
                if (dead) return;
                if (!ids.length) throw new Error('empty');
                blocked = false;
                setError('');
                target.cuePlaylist(ids, Math.max(0, ids.indexOf(source.video ?? '')));
              })
              .catch(() => {
                if (dead) return;
                setError('This playlist cannot be loaded.');
                if (source.video) target.cueVideoById(source.video);
              });
          },
        },
      });
    }).catch(() => !dead && setError('YouTube cannot be reached.'));
    return () => {
      dead = true;
      clearInterval(timer);
      yt.current = null;
      player?.destroy();
      host.replaceChildren();
    };
  }, [source, host]);

  useEffect(() => {
    if (source) {
      if (!ready || !yt.current) return;
      yt.current.setVolume(volume * 100);
      if (silent) yt.current.mute();
      else yt.current.unMute();
      yt.current.setLoop(repeat);
      if (source.list) yt.current.setShuffle(shuffle);
    } else {
      audio.current!.volume = volume;
      audio.current!.muted = silent;
    }
  }, [volume, silent, repeat, shuffle, ready, source, i]);
  useEffect(() => {
    if (source) return;
    if (playing) audio.current!.play().catch(() => setPlaying(false));
    else audio.current!.pause();
  }, [playing, i, source]);

  const track = source
    ? { id: info.id, title: info.title || 'YouTube playlist', mood: info.author || (ready ? 'Press play' : 'Loading…'), color: '#3a0d12', video: '', art: info.id ? youtubeThumb(info.id) : cover(tracks[0].id) }
    : tracks[i];
  const skip = (d: number) => {
    if (source) return d > 0 ? yt.current?.nextVideo() : yt.current?.previousVideo();
    setI((n) => (shuffle ? (n + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length : (n + d + tracks.length) % tracks.length));
  };
  return {
    audio, source, link, error, mount: setHost, i, track, playing, time, setTime, volume, setVolume, muted, setMuted, shuffle, setShuffle, repeat, setRepeat, skip,
    setPlaying: (on: boolean) => {
      if (!source) return setPlaying(on);
      if (on) yt.current?.playVideo();
      else yt.current?.pauseVideo();
    },
    pick: (n: number) => { setI(n); setPlaying(true); },
    seek: (at: number) => {
      if (source) yt.current?.seekTo(at, true);
      else audio.current!.currentTime = at;
    },
  };
}

const Context = createContext<ReturnType<typeof useProvidePlayer> | null>(null);
export const usePlayer = () => useContext(Context)!;

export function PlayerProvider({ sound, link, children }: { sound: boolean; link: string; children: ReactNode }) {
  const player = useProvidePlayer(sound, link);
  const { audio, source, track, repeat, skip, setTime } = player;
  return (
    <Context.Provider value={player}>
      {!source && <audio ref={audio} src={`/audio/${track.id}.m4a`} loop={repeat} onEnded={() => skip(1)} onTimeUpdate={(e) => setTime({ at: e.currentTarget.currentTime, len: e.currentTarget.duration || 24 })} />}
      {children}
    </Context.Provider>
  );
}

export function SeekBar({ className = '' }: { className?: string }) {
  const { time, seek } = usePlayer();
  return <input type="range" min={0} max={time.len || 1} step={0.1} value={time.at} onChange={(e) => seek(Number(e.target.value))} aria-label="Seek" style={{ '--fill': `${(time.len ? time.at / time.len : 0) * 100}%` } as CSSProperties} className={`slim bare ${className}`} />;
}

/** Kartu pemutar yang muncul saat pill di tengah menu bar diklik. */
export function PlayerCard({ closing, onClose, onSafari }: { closing: boolean; onClose: () => void; onSafari: () => void }) {
  const { track, playing, setPlaying, time, skip } = usePlayer();
  return (
    <div data-panel className="pointer-events-none absolute inset-x-0 top-1 z-[1100] flex justify-center">
      <div role="dialog" aria-label="Now playing" className={`pointer-events-auto w-[24rem] max-w-[94vw] rounded-[28px] border border-white/15 bg-black/85 p-3.5 text-white shadow-2xl backdrop-blur-2xl ${closing ? 'pop-out' : 'pop-in'}`} style={{ transformOrigin: 'top' }}>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-white/70"><span className={`h-2 w-2 rounded-full bg-[#30d158] ${playing ? 'disc' : ''}`} />{playing ? 'PLAYING' : 'PAUSED'}</span>
          <span className="flex gap-1.5">
            <button type="button" onClick={onSafari} className="pill gap-1.5 px-2.5">Safari<Icon name="external" size={11} /></button>
            <button type="button" aria-label="Close player" onClick={onClose} className="pill w-6 justify-center"><Icon name="close" size={11} /></button>
          </span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={track.art} alt="" className="h-14 w-14 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-bold leading-tight">{track.title}</p>
            <p className="text-xs text-white/55">{track.mood}</p>
            <p className="mt-1.5 flex items-center gap-2 text-[10px] tabular-nums text-white/55">{clock(time.at)}<SeekBar className="flex-1" />{clock(time.len)}</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-center gap-6">
          <button type="button" aria-label="Previous track" onClick={() => skip(-1)} className="transition-transform active:scale-90"><Icon name="prev" size={20} filled /></button>
          <button type="button" aria-label={playing ? 'Pause track' : 'Play track'} onClick={() => setPlaying(!playing)} className="grid h-10 w-10 place-items-center rounded-full bg-white text-black transition-transform active:scale-90"><Icon name={playing ? 'pause' : 'play'} size={18} filled /></button>
          <button type="button" aria-label="Next track" onClick={() => skip(1)} className="transition-transform active:scale-90"><Icon name="next" size={20} filled /></button>
        </div>
      </div>
    </div>
  );
}
