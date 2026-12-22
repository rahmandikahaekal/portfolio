/** Live wallpaper bawaan untuk semua pengunjung: tambahkan link YouTube di sini. */
export const liveWallpapers: string[] = ['https://www.youtube.com/watch?v=784dsKVrdjQ'];
/** Link yang langsung terpasang saat kunjungan pertama ('' = wallpaper biasa). */
export const defaultLive = 'https://www.youtube.com/watch?v=784dsKVrdjQ';

/** Playlist bawaan widget musik untuk semua pengunjung ('' = empat loop di public/audio). */
export const defaultPlaylist = 'https://www.youtube.com/watch?v=ebfboqfPYGk&list=PLRRImHCgal5uhkXY_qXbD-nduIIXrzXxh';

export type Source = { list?: string; video?: string };
/** Terima link playlist, link video, atau ID playlist. */
export function youtubeSource(link: string): Source | null {
  const text = link.trim();
  const list = text.match(/[?&]list=([\w-]+)/)?.[1] ?? (/^(PL|OLAK|UU|FL)[\w-]{10,}$/.test(text) ? text : undefined);
  const video = youtubeId(text) ?? undefined;
  return list || video ? { list, video } : null;
}

/** Bagian YouTube IFrame API yang dipakai pemutar. */
export type YTPlayer = {
  cueVideoById(id: string): void; cuePlaylist(ids: string[], index: number): void; getPlaylist(): string[] | null;
  playVideo(): void; pauseVideo(): void; nextVideo(): void; previousVideo(): void; seekTo(s: number, ahead: boolean): void;
  setVolume(v: number): void; mute(): void; unMute(): void; setShuffle(on: boolean): void; setLoop(on: boolean): void; destroy(): void;
  getCurrentTime(): number; getDuration(): number; getVideoData(): { video_id: string; title: string; author: string };
};
type YTEvent = { target: YTPlayer; data: number };
type YTApi = { Player: new (el: HTMLElement, options: object) => YTPlayer };
let api: Promise<YTApi> | undefined;
export function loadYouTube() {
  api ??= new Promise<YTApi>((resolve, reject) => {
    const w = window as unknown as { YT?: YTApi; onYouTubeIframeAPIReady?: () => void };
    w.onYouTubeIframeAPIReady = () => resolve(w.YT!);
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => { api = undefined; script.remove(); reject(new Error('YouTube unreachable')); };
    document.head.append(script);
  });
  return api;
}
export type { YTEvent };

export function youtubeId(link: string) {
  const text = link.trim();
  return text.match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})/)?.[1] ?? (/^[\w-]{11}$/.test(text) ? text : null);
}
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

/** Video tanpa suara yang memenuhi layar di belakang desktop. */
export function LiveWallpaper({ id }: { id: string }) {
  return (
    <iframe
      key={id}
      title="Live wallpaper"
      tabIndex={-1}
      allow="autoplay; encrypted-media"
      referrerPolicy="strict-origin-when-cross-origin"
      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1&rel=0&disablekb=1&iv_load_policy=3`}
      className="fade-in pointer-events-none absolute left-1/2 top-1/2 h-[max(100vh,56.25vw)] w-[max(100vw,177.78vh)] -translate-x-1/2 -translate-y-1/2 scale-[1.15] border-0"
    />
  );
}
