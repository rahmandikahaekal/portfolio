'use client';
import { useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react';

/** Menahan elemen sebentar setelah ditutup supaya animasi keluarnya terlihat. */
export function usePresence<T>(value: T | null, ms = 180) {
  const [kept, setKept] = useState(value);
  useEffect(() => {
    if (value !== null) return setKept(value);
    const id = setTimeout(() => setKept(null), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return { value: value ?? kept, closing: value === null && kept !== null };
}

export function useNow(every = 1000) {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}

export function useViewport() {
  const [size, setSize] = useState({ w: 1280, h: 720 });
  useEffect(() => {
    const read = () => setSize({ w: innerWidth, h: innerHeight });
    read();
    addEventListener('resize', read);
    return () => removeEventListener('resize', read);
  }, []);
  return size;
}

/** Mulai gerakan geser; onMove menerima selisih dari titik awal. */
export function startDrag(e: ReactPointerEvent, onMove: (dx: number, dy: number, ev: PointerEvent) => void, onEnd?: (ev: PointerEvent) => void) {
  if (e.button !== 0) return;
  e.preventDefault();
  const x = e.clientX;
  const y = e.clientY;
  const move = (ev: PointerEvent) => onMove(ev.clientX - x, ev.clientY - y, ev);
  const up = (ev: PointerEvent) => {
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', up);
    document.body.classList.remove('dragging');
    onEnd?.(ev);
  };
  // iframe (YouTube) tidak boleh menelan gerakan pointer saat menggeser
  document.body.classList.add('dragging');
  addEventListener('pointermove', move);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
}

/**
 * Pembesaran ikon dock ala macOS: skala tiap ikon mengikuti jarak kursor,
 * bukan lompat per ikon. Dipasang sebagai ref pada elemen dock.
 */
export function magnifyDock(dock: HTMLElement | null) {
  if (!dock) return;
  const peak = 0.6; // tambahan skala ikon tepat di bawah kursor
  const reach = 150; // jarak (px) sampai ikon tidak ikut membesar
  const scale = new Map<HTMLElement, number>();
  const rest = new Map<HTMLElement, number>(); // posisi ikon saat diam, relatif ke tengah dock
  let pointer: number | null = null;
  let frame = 0;
  const center = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };
  const tick = () => {
    const items = [...dock.querySelectorAll<HTMLElement>('.dock-item')];
    const middle = center(dock);
    if (items.every((el) => (scale.get(el) ?? 1) === 1)) items.forEach((el) => rest.set(el, center(el) - middle));
    let moving = false;
    for (const el of items) {
      const distance = pointer === null ? reach : Math.abs(pointer - middle - (rest.get(el) ?? center(el) - middle));
      const target = 1 + (distance < reach ? peak * Math.cos((distance / reach) * (Math.PI / 2)) ** 2 : 0);
      const current = scale.get(el) ?? 1;
      const next = Math.abs(target - current) < 0.002 ? target : current + (target - current) * 0.22;
      if (next !== target) moving = true;
      scale.set(el, next);
      el.style.setProperty('--s', String(next));
    }
    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  const run = () => { frame ||= requestAnimationFrame(tick); };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || innerWidth < 768 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pointer = e.clientX;
    run();
  };
  const leave = () => { pointer = null; run(); };
  dock.addEventListener('pointermove', move);
  dock.addEventListener('pointerleave', leave);
  return () => {
    cancelAnimationFrame(frame);
    dock.removeEventListener('pointermove', move);
    dock.removeEventListener('pointerleave', leave);
  };
}

/** Tanggal dan jam sekarang di zona waktu kota, bukan zona waktu pengunjung. */
export function cityNow(now: Date, timeZone: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map((x) => [x.type, x.value]));
  return { year: Number(p.year), month: Number(p.month) - 1, day: Number(p.day), date: `${p.day}-${p.month}-${p.year}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}
