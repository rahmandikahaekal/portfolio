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
