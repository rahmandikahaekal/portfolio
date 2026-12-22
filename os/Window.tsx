'use client';
import { useState, type ReactNode } from 'react';
import { apps, type AppId } from './data';
import { startDrag } from './hooks';

export type Win = { app: AppId; slug?: string; z: number; min: boolean; max: boolean; closing?: boolean };

export default function Window({ win, index, title, mobile, onClose, onMin, onMax, onFocus, children }: {
  win: Win; index: number; title: string; mobile: boolean; onClose: () => void; onMin: () => void; onMax: () => void; onFocus: () => void; children: ReactNode;
}) {
  const spec = apps[win.app];
  const [box, setBox] = useState(() => {
    const w = Math.min(spec.w, innerWidth - 24);
    const h = Math.min(spec.h, innerHeight - 160);
    return { x: Math.max(12, (innerWidth - w) / 2 + (index % 5) * 26 - 52), y: Math.max(8, (innerHeight - h) / 2 - 60 + (index % 5) * 22), w, h };
  });
  const full = mobile || win.max;
  // Finder dan System Settings tanpa bilah judul: tombol lampu menempel di atas sidebar
  const bare = win.app === 'settings' || win.app === 'finder';

  const move = (e: React.PointerEvent) => {
    if (full || (e.target as HTMLElement).closest('button')) return;
    startDrag(e, (dx, dy) => setBox({ ...box, x: Math.min(innerWidth - 80, Math.max(80 - box.w, box.x + dx)), y: Math.max(0, Math.min(innerHeight - 90, box.y + dy)) }));
  };
  const resize = (e: React.PointerEvent) => {
    e.stopPropagation();
    startDrag(e, (dx, dy) => setBox({ ...box, w: Math.max(340, box.w + dx), h: Math.max(240, box.h + dy) }));
  };

  return (
    <section
      role="dialog"
      aria-label={spec.name}
      onPointerDownCapture={onFocus}
      // bagian bertanda data-handle ikut bisa dipakai menggeser jendela
      onPointerDown={(e) => { const t = e.target as HTMLElement; if (bare && t.closest('[data-handle]') && !t.closest('button,input,a')) move(e); }}
      style={{ zIndex: 100 + win.z, ...(full ? { left: mobile ? 6 : 0, top: mobile ? 6 : 0, right: mobile ? 6 : 0, bottom: mobile ? 84 : 0 } : { left: box.x, top: box.y, width: box.w, height: box.h }) }}
      className={`os-window ${win.closing ? 'pop-out' : win.min ? 'min-out' : 'pop-in'} ${win.max ? '!rounded-none' : ''}`}
    >
      <header onPointerDown={move} onDoubleClick={onMax} className={`titlebar ${bare ? 'absolute left-0 top-0 z-10 !border-0' : ''}`}>
        <span className="lights">
          <button type="button" aria-label="Close" onClick={onClose} className="bg-[#ff5f57]">✕</button>
          <button type="button" aria-label="Minimize" onClick={onMin} className="bg-[#febc2e]">−</button>
          <button type="button" aria-label="Zoom" onClick={onMax} className="bg-[#28c840]">＋</button>
        </span>
        {!bare && <span className="truncate text-[13px] font-semibold">{title}</span>}
        {!bare && <span className="w-14" />}
      </header>
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
      {!full && <span aria-hidden onPointerDown={resize} className="grip" />}
    </section>
  );
}
