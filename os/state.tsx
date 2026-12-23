'use client';
import { createContext, useContext } from 'react';
import type { AppId, Site } from './data';
import { defaultLive, defaultPlaylist, youtubeId } from './youtube';

export const walls = [
  ['prism', 'Prism', true], ['glassy', 'Glassy', true], ['aurora', 'Aurora', true], ['sky', 'Sky', true], ['watercolor', 'Watercolor', true],
  ['perla', 'Perla', true], ['kai', 'Kai', true], ['silk-gold', 'Silk Gold', true], ['lagoon', 'Lagoon', true], ['kasane-crimson', 'Crimson', false],
  ['kasane-violet', 'Violet', false], ['kasane-ochre', 'Ochre', false], ['forms', 'Forms', false], ['mist', 'Mist', false], ['glint', 'Glint', false], ['rings', 'Rings', false],
] as const;

export const widgetSpecs = {
  github: { name: 'GitHub', w: 196, h: 196 }, weather: { name: 'Weather', w: 186, h: 186 }, clock: { name: 'Clock', w: 186, h: 186 },
  profile: { name: 'Profile', w: 186, h: 196 }, music: { name: 'Music', w: 394, h: 214 }, pinned: { name: 'Pinned Work', w: 366, h: 192 }, memo: { name: 'Quick Memo', w: 366, h: 170 },
  prayer: { name: 'Prayer Times', w: 196, h: 196 }, calendar: { name: 'Calendar', w: 186, h: 196 },
} as const;
export type WidgetId = keyof typeof widgetSpecs;
export type Box = { x: number; y: number; w: number; h: number };

export type Settings = { playlist: string; live: string | null; saved: string[]; auto: boolean; font: 'jakarta' | 'inter' | 'geist'; dark: boolean; wall: number; rotate: boolean; animate: boolean; brightness: number; sound: boolean; focus: boolean; hidden: WidgetId[] };
export const defaults: Settings = { playlist: defaultPlaylist, live: youtubeId(defaultLive), saved: [], auto: false, font: 'jakarta', dark: true, wall: 0, rotate: false, animate: true, brightness: 100, sound: true, focus: false, hidden: [] };

export type Note = { id: number; app: AppId; title: string; body: string; at: number };
export type OS = {
  site: Site;
  settings: Settings;
  set: (patch: Partial<Settings>) => void;
  open: (app: AppId, slug?: string) => void;
  close: (app: AppId) => void;
  notify: (app: AppId, title: string, body: string) => void;
  memo: string;
  setMemo: (value: string) => void;
  trash: string[];
  setTrash: (value: string[]) => void;
  setLang: (lang: string) => void;
  gallery: () => void;
};
export const OSContext = createContext<OS | null>(null);
export const useOS = () => useContext(OSContext)!;

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

/** Efek suara antarmuka: deretan nada pendek. */
export const sounds = {
  Click: [520], Toggle: [420, 640], Window: [330, 495], Snap: [900], Chime: [660, 880, 1320], Shutter: [1500, 300], Trash: [300, 220, 150], Wake: [392, 523, 784],
};
let audio: AudioContext | undefined;
export function play(name: keyof typeof sounds = 'Click') {
  try {
    audio ??= new AudioContext();
    sounds[name].forEach((freq, i) => {
      const at = audio!.currentTime + i * 0.07;
      const o = audio!.createOscillator();
      const g = audio!.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.035, at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
      o.connect(g).connect(audio!.destination);
      o.start(at);
      o.stop(at + 0.1);
    });
  } catch {}
}
