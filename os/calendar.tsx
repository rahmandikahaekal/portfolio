'use client';
/* Widget kalender (Masehi + Hijriah + hari libur) dan tampilan setahun penuh. */
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { hijri, hijriMonths, holidays, holidayYears, type Holiday } from '../lib/holidays';
import { cityNow, useNow } from './hooks';
import { useOS } from './state';

const iso = (year: number, month: number, day: number) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
const byDate = new Map<string, Holiday[]>();
for (const h of holidays) byDate.set(h.date, [...(byDate.get(h.date) ?? []), h]);

/** Data satu bulan: offset hari pertama, tiap tanggal, dan nama bulan Hijriah yang dilewati. */
function monthData(year: number, month: number, lang: 'id' | 'en') {
  const first = new Date(Date.UTC(year, month, 1));
  const days = Array.from({ length: new Date(Date.UTC(year, month + 1, 0)).getUTCDate() }, (_, i) => {
    const date = iso(year, month, i + 1);
    const h = hijri(Date.parse(date));
    const events = byDate.get(date) ?? [];
    return { day: i + 1, date, h, events, sunday: (first.getUTCDay() + i) % 7 === 0 };
  });
  const [a, b] = [days[0].h, days[days.length - 1].h];
  const name = (x: typeof a) => hijriMonths[lang][x.month - 1];
  const span = a.month === b.month ? `${name(a)} ${a.year}` : `${name(a)}${a.year === b.year ? '' : ` ${a.year}`}–${name(b)} ${b.year}`;
  return { first, gap: first.getUTCDay(), days, span: `${span} H` };
}

const describe = (d: ReturnType<typeof monthData>['days'][number], lang: 'id' | 'en') =>
  [`${d.h.day} ${hijriMonths[lang][d.h.month - 1]} ${d.h.year} H`, ...d.events.map((e) => e[lang])].join(' · ');
const tone = (d: { events: Holiday[]; sunday: boolean }, current: boolean) =>
  current ? 'bg-[#e0352b] font-bold text-white'
  : d.events.some((e) => !e.joint) ? 'bg-[#e0352b]/15 font-bold text-[#e0352b]'
  : d.events.length ? 'bg-[#f59e0b]/25 font-bold text-[#92400e]'
  : d.sunday ? 'text-[#e0352b]' : '';
const weekdayNames = (locale: string) => Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(1970, 0, 4 + i)).toLocaleDateString(locale, { weekday: 'narrow', timeZone: 'UTC' }));

export function Calendar() {
  const { site: { city, lang } } = useOS();
  const now = useNow(30_000);
  const [offset, setOffset] = useState(0);
  const [year, setYear] = useState<number | null>(null);
  if (!now) return null;
  const id = lang === 'id';
  const l = id ? 'id' : 'en';
  const locale = id ? 'id-ID' : 'en-GB';
  const today = cityNow(now, city.tz);
  const todayIso = iso(today.year, today.month, today.day);
  const view = monthData(today.year, today.month + offset, l);
  return (
    <div className="flex h-full flex-col p-2.5 text-[#1d1d1f]">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => setOffset(0)} title={id ? 'Kembali ke hari ini' : 'Back to today'} className="text-[11px] font-bold uppercase text-[#e0352b]">{view.first.toLocaleDateString(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' })}</button>
        <span className="flex gap-0.5 text-sm leading-none">
          <button type="button" aria-label={id ? 'Kalender setahun' : 'Year calendar'} title={id ? 'Kalender setahun' : 'Year calendar'} onClick={() => setYear(view.first.getUTCFullYear())} className="h-5 w-5 rounded-full text-[11px] hover:bg-black/10">▦</button>
          {[-1, 1].map((step) => <button key={step} type="button" aria-label={step < 0 ? 'Previous month' : 'Next month'} onClick={() => setOffset(offset + step)} className="h-5 w-5 rounded-full hover:bg-black/10">{step < 0 ? '‹' : '›'}</button>)}
        </span>
      </div>
      <p className="truncate text-[9px] text-[#0f766e]">{view.span}</p>
      <div className="mt-0.5 grid min-h-0 flex-1 grid-cols-7 content-between justify-items-center text-[10px] tabular-nums">
        {weekdayNames(locale).map((d, i) => <span key={i} className={`font-semibold ${i ? 'text-black/45' : 'text-[#e0352b]'}`}>{d}</span>)}
        {Array.from({ length: view.gap }, (_, i) => <span key={`gap${i}`} />)}
        {view.days.map((d) => (
          <span key={d.day} title={describe(d, l)} aria-current={d.date === todayIso ? 'date' : undefined} className={`grid h-[17px] w-[17px] place-items-center rounded-full ${tone(d, d.date === todayIso)}`}>{d.day}</span>
        ))}
      </div>
      {year !== null && createPortal(<YearView year={year} onYear={setYear} today={todayIso} lang={l} locale={locale} />, document.body)}
    </div>
  );
}

function YearView({ year, onYear, today, lang, locale }: { year: number; onYear: (y: number | null) => void; today: string; lang: 'id' | 'en'; locale: string }) {
  const dialog = useRef<HTMLDialogElement | null>(null);
  const id = lang === 'id';
  const known = holidayYears.includes(year);
  const nav = 'h-8 w-8 rounded-full border border-black/15 hover:bg-black/5';
  return (
    <dialog
      ref={(el) => { dialog.current = el; if (el && !el.open) el.showModal(); }}
      onClose={() => onYear(null)}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      className="m-auto max-h-[88vh] w-[min(94vw,62rem)] rounded-2xl bg-white p-0 text-[#1d1d1f] backdrop:bg-black/60"
    >
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-black/10 bg-white px-5 py-3">
        <div className="flex items-center gap-2">
          <button type="button" aria-label={id ? 'Tahun sebelumnya' : 'Previous year'} onClick={() => onYear(year - 1)} className={nav}>‹</button>
          <h2 className="text-lg font-bold tabular-nums">{id ? 'Kalender' : 'Calendar'} {year}</h2>
          <button type="button" aria-label={id ? 'Tahun berikutnya' : 'Next year'} onClick={() => onYear(year + 1)} className={nav}>›</button>
        </div>
        <p className="flex flex-wrap items-center gap-3 text-xs">
          <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[#e0352b]/40" />{id ? 'Libur nasional' : 'National holiday'}</span>
          <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[#f59e0b]/50" />{id ? 'Cuti bersama' : 'Collective leave'}</span>
          <span className="text-[#0f766e]">{id ? 'angka kecil = tanggal Hijriah' : 'small number = Hijri date'}</span>
        </p>
        <button type="button" onClick={() => dialog.current?.close()} className="rounded-full border border-black/15 px-3 py-1 text-xs font-semibold hover:bg-black/5">{id ? 'Tutup' : 'Close'}</button>
      </div>
      {!known && <p className="mx-5 mt-4 rounded-xl bg-[#fef3c7] px-4 py-2 text-xs text-[#92400e]">{id ? `Daftar hari libur ${year} belum tersedia.` : `Holiday list for ${year} is not available yet.`}</p>}
      <div className="grid gap-x-6 gap-y-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 12 }, (_, month) => {
          const m = monthData(year, month, lang);
          const events = m.days.flatMap((d) => d.events.map((e) => ({ ...e, day: d.day })));
          return (
            <section key={month}>
              <h3 className="font-bold text-[#e0352b]">{m.first.toLocaleDateString(locale, { month: 'long', timeZone: 'UTC' })}</h3>
              <p className="text-[10px] text-[#0f766e]">{m.span}</p>
              <div className="mt-1 grid grid-cols-7 justify-items-center gap-y-0.5 text-xs tabular-nums">
                {weekdayNames(locale).map((d, i) => <span key={i} className={`text-[10px] font-semibold ${i ? 'text-black/45' : 'text-[#e0352b]'}`}>{d}</span>)}
                {Array.from({ length: m.gap }, (_, i) => <span key={`gap${i}`} />)}
                {m.days.map((d) => (
                  <span key={d.day} title={describe(d, lang)} className={`flex h-8 w-8 flex-col items-center justify-center rounded-lg leading-none ${tone(d, d.date === today)}`}>
                    {d.day}
                    <small className={`mt-0.5 text-[8px] font-normal ${d.date === today ? 'text-white/80' : 'text-[#0f766e]'}`}>{d.h.day}</small>
                  </span>
                ))}
              </div>
              {events.length > 0 && (
                <ul className="mt-2 space-y-0.5 border-t border-black/10 pt-1.5 text-[11px]">
                  {events.map((e) => <li key={e.day + e.id} className="flex gap-2"><b className={`w-5 shrink-0 text-right tabular-nums ${e.joint ? 'text-[#b45309]' : 'text-[#e0352b]'}`}>{e.day}</b>{e[lang]}</li>)}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <p className="px-5 pb-4 text-[10px] text-black/50">{id ? 'Hari libur mengikuti SKB 3 Menteri. Tanggal Hijriah adalah perkiraan; awal bulan mengikuti penetapan Kementerian Agama.' : 'Holidays follow the Indonesian joint ministerial decree. Hijri dates are approximate; month starts follow the Ministry of Religious Affairs.'}</p>
    </dialog>
  );
}
