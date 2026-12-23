/* Hari libur nasional dan cuti bersama sesuai SKB 3 Menteri. Tambahkan tahun baru di sini kalau SKB-nya sudah terbit.
   2026: SKB No. 1497, 2, 5 Tahun 2025 · 2027: SKB No. 1205, 3, 2 Tahun 2026 (sumber: setneg.go.id). */
export type Holiday = { date: string; id: string; en: string; joint?: boolean; hijri?: [day: number, month: number] };

const names = {
  newYear: ['Tahun Baru Masehi', "New Year's Day"], isra: ['Isra Mikraj', "Isra and Mi'raj"], cny: ['Tahun Baru Imlek', 'Chinese New Year'],
  nyepi: ['Hari Suci Nyepi', 'Day of Silence (Nyepi)'], fitri: ['Idulfitri', 'Eid al-Fitr'], goodFriday: ['Wafat Yesus Kristus', 'Good Friday'],
  easter: ['Paskah', 'Easter Sunday'], labour: ['Hari Buruh', 'Labour Day'], ascension: ['Kenaikan Yesus Kristus', 'Ascension Day'],
  adha: ['Iduladha', 'Eid al-Adha'], waisak: ['Hari Raya Waisak', 'Vesak Day'], pancasila: ['Hari Lahir Pancasila', 'Pancasila Day'],
  muharam: ['Tahun Baru Islam', 'Islamic New Year'], independence: ['Proklamasi Kemerdekaan', 'Independence Day'],
  maulid: ['Maulid Nabi Muhammad', "Prophet's Birthday"], christmas: ['Hari Raya Natal', 'Christmas Day'],
} as const;
const h = (date: string, key: keyof typeof names, hijri?: [number, number]): Holiday => ({ date, id: names[key][0], en: names[key][1], hijri });
const cuti = (date: string, key: keyof typeof names): Holiday => ({ date, id: `Cuti bersama ${names[key][0]}`, en: `Collective leave: ${names[key][1]}`, joint: true });

export const holidays: Holiday[] = [
  h('2026-01-01', 'newYear'), h('2026-01-16', 'isra', [27, 7]), cuti('2026-02-16', 'cny'), h('2026-02-17', 'cny'), cuti('2026-03-18', 'nyepi'), h('2026-03-19', 'nyepi'),
  cuti('2026-03-20', 'fitri'), h('2026-03-21', 'fitri', [1, 10]), h('2026-03-22', 'fitri'), cuti('2026-03-23', 'fitri'), cuti('2026-03-24', 'fitri'),
  h('2026-04-03', 'goodFriday'), h('2026-04-05', 'easter'), h('2026-05-01', 'labour'), h('2026-05-14', 'ascension'), cuti('2026-05-15', 'ascension'),
  h('2026-05-27', 'adha', [10, 12]), cuti('2026-05-28', 'adha'), h('2026-05-31', 'waisak'), h('2026-06-01', 'pancasila'), h('2026-06-16', 'muharam', [1, 1]),
  h('2026-08-17', 'independence'), h('2026-08-25', 'maulid', [12, 3]), cuti('2026-12-24', 'christmas'), h('2026-12-25', 'christmas'),

  h('2027-01-01', 'newYear'), h('2027-01-05', 'isra', [27, 7]), cuti('2027-02-05', 'cny'), h('2027-02-06', 'cny'), h('2027-03-08', 'nyepi'), cuti('2027-03-09', 'fitri'),
  h('2027-03-10', 'fitri', [1, 10]), h('2027-03-11', 'fitri'), cuti('2027-03-12', 'fitri'), cuti('2027-03-15', 'fitri'),
  cuti('2027-03-25', 'goodFriday'), h('2027-03-26', 'goodFriday'), h('2027-03-28', 'easter'), h('2027-05-01', 'labour'), h('2027-05-06', 'ascension'),
  h('2027-05-17', 'adha', [10, 12]), cuti('2027-05-18', 'adha'), cuti('2027-05-19', 'waisak'), h('2027-05-20', 'waisak'), h('2027-06-01', 'pancasila'),
  h('2027-06-06', 'muharam', [1, 1]), h('2027-08-15', 'maulid', [12, 3]), h('2027-08-17', 'independence'), cuti('2027-12-24', 'christmas'), h('2027-12-25', 'christmas'), h('2027-12-26', 'isra', [27, 7]),
];
export const holidayYears = [...new Set(holidays.map((x) => Number(x.date.slice(0, 4))))];

const DAY = 86_400_000;
const umalqura = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
const parts = (time: number) => {
  const p = Object.fromEntries(umalqura.formatToParts(time).map((x) => [x.type, x.value]));
  return { day: Number(p.day), month: Number(p.month), year: parseInt(p.year ?? p.relatedYear, 10) };
};
// Penetapan pemerintah bisa selisih sehari dari Umm al-Qura; selisihnya dibaca dari hari raya Islam terdekat.
const anchors = holidays.filter((x) => x.hijri).map((x) => {
  const time = Date.parse(x.date);
  const [day, month] = x.hijri!;
  const lag = [0, 1, -1].find((n) => { const p = parts(time - n * DAY); return p.day === day && p.month === month; }) ?? 0;
  return { time, lag };
});

export const hijriMonths = {
  id: ['Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jumadilawal', 'Jumadilakhir', 'Rajab', 'Syakban', 'Ramadan', 'Syawal', 'Zulkaidah', 'Zulhijah'],
  en: ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qi'dah", 'Dhu al-Hijjah'],
};
// Koreksi diterapkan per awal bulan, supaya urutan tanggal dalam satu bulan tidak meloncat.
function correctedStart(umalquraStart: number) {
  const near = anchors.reduce((a, b) => (Math.abs(b.time - umalquraStart) < Math.abs(a.time - umalquraStart) ? b : a));
  return umalquraStart + (Math.abs(near.time - umalquraStart) < 200 * DAY ? near.lag : 0) * DAY;
}
const firstOf = (time: number) => time - (parts(time).day - 1) * DAY;
// sebulan tidak boleh lebih dari 30 hari: awal bulan paling lambat 30 hari setelah awal bulan sebelumnya
const monthStart = (first: number) => Math.min(correctedStart(first), correctedStart(firstOf(first - DAY)) + 30 * DAY);
export function hijri(time: number) {
  let first = firstOf(time);
  if (time < monthStart(first)) first = firstOf(first - DAY);
  else if (time >= monthStart(firstOf(first + 31 * DAY))) first = firstOf(first + 31 * DAY);
  const { month, year } = parts(first);
  return { day: Math.round((time - monthStart(first)) / DAY) + 1, month, year };
}
