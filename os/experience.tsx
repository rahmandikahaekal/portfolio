'use client';
import { useRef, useState } from 'react';
import type { Site } from './data';

type Job = Site['experience'][number];
type Media = Job['media'][number];
const LIMIT = 6;

/** Riwayat kerja ala LinkedIn: jabatan berurutan di perusahaan yang sama dikelompokkan. */
export function Experience({ jobs }: { jobs: Job[] }) {
  const groups: Job[][] = [];
  for (const job of jobs) {
    const last = groups[groups.length - 1];
    if (last && last[0].company === job.company) last.push(job);
    else groups.push([job]);
  }
  return groups.map((g) => (
    <section key={g[0].slug} className="mt-2 rounded-xl border border-line p-3 text-[13px]">
      <p className="font-semibold text-[#0a84ff]">{g[0].company}</p>
      <div className={g.length > 1 ? 'ml-1 border-l-2 border-line pl-3' : ''}>
        {g.map((job) => <Role key={job.slug} job={job} />)}
      </div>
    </section>
  ));
}

function Role({ job }: { job: Job }) {
  const [more, setMore] = useState(false);
  return (
    <article className="mt-3 first:mt-1">
      <p className="font-semibold">{job.role}</p>
      <p className="text-xs opacity-60">{[job.period, job.type, job.location].filter(Boolean).join(' · ')}</p>
      <p className="mt-1 whitespace-pre-line opacity-80">{more ? job.description || job.summary : job.summary}</p>
      {job.description && <button type="button" onClick={() => setMore(!more)} aria-expanded={more} className="text-xs text-[#0a84ff]">{more ? 'Show less' : '…more'}</button>}
      <Gallery media={job.media} limit={LIMIT} />
    </article>
  );
}

export function Gallery({ media, limit = media.length }: { media: Media[]; limit?: number }) {
  const [all, setAll] = useState(false);
  const [shown, setShown] = useState<Media | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const images = media.filter((m) => m.image);
  const links = media.filter((m) => !m.image);
  const open = (m: Media) => {
    setShown(m);
    dialog.current?.showModal();
  };
  return (
    <>
      {images.length > 0 && (
        <div className="mt-2 grid grid-cols-3 gap-2">
          {(all ? images : images.slice(0, limit)).map((m) => (
            <button key={m.image} type="button" onClick={() => open(m)} title={m.title} className="overflow-hidden rounded-lg border border-line">
              <img src={m.image!} alt={m.title} loading="lazy" className="aspect-[4/3] w-full bg-white object-contain" />
            </button>
          ))}
        </div>
      )}
      {images.length > limit && <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="mt-1 text-xs text-[#0a84ff]">{all ? 'Show less' : `+${images.length - limit} media`}</button>}
      {links.length > 0 && (
        <ul className="mt-2 space-y-1">
          {links.map((m) => (
            <li key={m.title} className="rounded-lg border border-line px-2 py-1.5 text-xs">
              {m.url ? <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-[#0a84ff]">{m.title} ↗</a> : m.title}
            </li>
          ))}
        </ul>
      )}
      <dialog ref={dialog} onClick={() => dialog.current?.close()} className="m-auto max-w-[min(92vw,70rem)] rounded-xl bg-[var(--window)] p-3 text-inherit backdrop:bg-black/70">
        {shown && (
          <>
            <img src={shown.image!} alt={shown.title} className="max-h-[80vh] w-full object-contain" />
            <p className="mt-2 flex justify-between gap-4 text-xs">
              <span>{shown.title}</span>
              {shown.url ? <a href={shown.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-[#0a84ff]">Visit ↗</a> : <button type="button" className="text-[#0a84ff]">Close</button>}
            </p>
          </>
        )}
      </dialog>
    </>
  );
}
