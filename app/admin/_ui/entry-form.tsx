'use client';
/* Satu form untuk semua jenis konten; isiannya ditentukan lib/admin-schema. */
/* eslint-disable @next/next/no-img-element, @next/next/no-html-link-for-pages */
import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { fromSlug, schema, type Field, type Kind } from '../../../lib/admin-schema';

type Values = Record<string, unknown>;
type Row = { key: string; title: string; image: string | null; url: string };
const input = 'w-full rounded-xl border border-[#d9def0] bg-white px-3 py-2 text-sm outline-none focus:border-[#4f46e5]';
const card = 'rounded-2xl border border-[#e6e9f4] bg-white p-5';
const link = 'font-semibold text-[#4f46e5]';
const Label = ({ text, children }: { text: string; children: ReactNode }) => (
  <label className="block"><span className="mb-1 block text-xs font-semibold text-[#5b6079]">{text}</span>{children}</label>
);
const newKey = () => Math.random().toString(36).slice(2, 10);
const accept = 'image/jpeg,image/png,image/webp';

function ImageInput({ name, label, current }: { name: string; label: string; current: string | null }) {
  const [kept, setKept] = useState(current);
  const [preview, setPreview] = useState(current);
  const file = useRef<HTMLInputElement>(null);
  return (
    <div>
      <span className="mb-1 block text-xs font-semibold text-[#5b6079]">{label}</span>
      <div className="flex flex-wrap items-center gap-3">
        {preview && <img src={preview} alt="" className="h-20 w-32 rounded-lg object-cover" />}
        <input ref={file} type="file" name={`${name}.file`} accept={accept} aria-label={label} className="text-sm" onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : kept); }} />
        {preview && <button type="button" className="text-[#b91c1c]" onClick={() => { setKept(null); setPreview(null); if (file.current) file.current.value = ''; }}>Hapus gambar</button>}
      </div>
      <input type="hidden" name={name} value={kept ?? ''} />
    </div>
  );
}

function MediaInput({ name, initial }: { name: string; initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const update = (key: string, change: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...change } : r)));
  const move = (i: number, by: number) => setRows((all) => { const next = [...all]; [next[i], next[i + by]] = [next[i + by], next[i]]; return next; });
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-[#5b6079]">Media ({rows.length})</p>
      {rows.map((r, i) => (
        <div key={r.key} className="flex flex-wrap gap-3 rounded-xl border border-[#e6e9f4] p-3">
          {previews[r.key] || r.image ? <img src={previews[r.key] || r.image!} alt="" className="h-20 w-28 rounded-lg object-cover" /> : <span className="grid h-20 w-28 place-items-center rounded-lg bg-[#eef1ff] text-[11px] text-[#8b90a8]">Tanpa gambar</span>}
          <div className="min-w-60 flex-1 space-y-2">
            <input aria-label={`Judul media ${i + 1}`} placeholder="Judul" value={r.title} onChange={(e) => update(r.key, { title: e.target.value })} className={input} />
            <input aria-label={`Link media ${i + 1}`} placeholder="Link (opsional)" value={r.url} onChange={(e) => update(r.key, { url: e.target.value })} className={input} />
            <input type="file" name={`media.file.${r.key}`} accept={accept} aria-label={`Gambar media ${i + 1}`} className="text-xs" onChange={(e) => { const f = e.target.files?.[0]; setPreviews((p) => ({ ...p, [r.key]: f ? URL.createObjectURL(f) : '' })); }} />
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="flex gap-1">
              <button type="button" aria-label="Naikkan" disabled={i === 0} onClick={() => move(i, -1)} className="rounded-lg border border-[#d9def0] px-2 disabled:opacity-30">↑</button>
              <button type="button" aria-label="Turunkan" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="rounded-lg border border-[#d9def0] px-2 disabled:opacity-30">↓</button>
            </span>
            <button type="button" onClick={() => setRows(rows.filter((x) => x.key !== r.key))} className="text-[#b91c1c]">Hapus</button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => setRows([...rows, { key: newKey(), title: '', image: null, url: '' }])} className={link}>+ Tambah media</button>
      <input type="hidden" name={name} value={JSON.stringify(rows)} />
    </div>
  );
}

function DocInput({ name, label, initial }: { name: string; label: string; initial: string }) {
  const [text, setText] = useState(initial);
  const [uploads, setUploads] = useState<string[]>([]);
  const area = useRef<HTMLTextAreaElement>(null);
  // tiap gambar punya input file sendiri supaya ikut terkirim bersama form
  function picked(key: string, e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) return;
    const at = area.current?.selectionStart ?? text.length;
    setText(`${text.slice(0, at).replace(/\n*$/, '')}\n\n![keterangan gambar](upload:${key})\n\n${text.slice(at).replace(/^\n*/, '')}`.replace(/^\n+/, ''));
    setUploads((u) => [...u, newKey()]);
  }
  const slots = uploads.length ? uploads : ['awal'];
  return (
    <div>
      <Label text={label}>
        <textarea ref={area} name={name} rows={14} value={text} onChange={(e) => setText(e.target.value)} className={`${input} font-mono`} />
      </Label>
      {[...(uploads.length ? ['awal'] : []), ...slots].map((slot, i, all) => {
        const key = `${name.replace(/\W/g, '')}${slot}`;
        return (
          <label key={key} className={i === all.length - 1 ? `${link} mt-1 inline-block cursor-pointer` : 'hidden'}>
            + Sisipkan gambar di posisi kursor
            <input type="file" name={`upload.${key}`} accept={accept} className="sr-only" onChange={(e) => picked(key, e)} />
          </label>
        );
      })}
    </div>
  );
}

export function EntryForm({ kind, slug, values, docs, base, works }: { kind: Kind; slug: string; values: Values; docs: { en: string; id: string }; base: string[]; works: [string, string][] }) {
  const spec = schema[kind];
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const back = `/admin/${kind}`;

  async function send(body: FormData, done: string) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/admin/save/${kind}`, { method: 'POST', body });
      const json = await res.json();
      if (json.ok) return location.assign(`${back}?${done}=1`);
      setError(json.error);
    } catch {
      setError('Gagal menghubungi server. Kalau gambarnya besar, perkecil dulu (total maks. 4 MB).');
    }
    setBusy(false);
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    send(new FormData(e.currentTarget), 'saved');
  };
  const remove = () => {
    const body = new FormData();
    body.set('action', 'delete');
    body.set('slug', slug);
    base.forEach((h) => body.append('base', h));
    send(body, 'deleted');
  };

  const field = (f: Field) => {
    const value = slug ? (values[f.name] ?? (f.name === spec.slugField ? fromSlug(slug) : undefined)) : f.initial;
    if (f.type === 'bi') {
      const both = (value ?? {}) as { en?: string; id?: string };
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {(['id', 'en'] as const).map((lang) => (
            <Label key={lang} text={`${f.label} (${lang === 'id' ? 'Indonesia' : 'English'})`}>
              {f.rows ? <textarea name={`${f.name}.${lang}`} rows={f.rows} defaultValue={both[lang] ?? ''} className={input} /> : <input name={`${f.name}.${lang}`} defaultValue={both[lang] ?? ''} className={input} />}
            </Label>
          ))}
        </div>
      );
    }
    if (f.type === 'doc')
      return (
        <div className="space-y-4">
          <p className="text-xs text-[#71758a]">Format Markdown: <code>## Judul bagian</code>, <code>**tebal**</code>, <code>- daftar</code>, <code>[teks](https://…)</code></p>
          {(['id', 'en'] as const).map((lang) => <DocInput key={lang} name={`${f.name}.${lang}`} label={`${f.label} (${lang === 'id' ? 'Indonesia' : 'English'})`} initial={docs[lang]} />)}
        </div>
      );
    if (f.type === 'image') return <ImageInput name={f.name} label={f.label} current={(value as string) ?? null} />;
    if (f.type === 'media') return <MediaInput name={f.name} initial={((value ?? []) as Row[]).map((m, i) => ({ key: `m${i}`, title: m.title ?? '', image: m.image ?? null, url: m.url ?? '' }))} />;
    if (f.type === 'check') return <label className="flex items-center gap-2"><input type="checkbox" name={f.name} defaultChecked={!!value} /> {f.label}</label>;
    if (f.type === 'select' || f.type === 'work')
      return (
        <Label text={f.label}>
          <select name={f.name} defaultValue={(value as string) ?? ''} className={input}>
            {f.type === 'work' && <option value="">— tidak ada —</option>}
            {(f.type === 'work' ? works : f.options!).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Label>
      );
    const initial = f.type === 'tags' ? ((value ?? []) as string[]).join(', ') : String(value ?? '');
    return <Label text={f.label}><input type={f.type === 'tags' ? 'text' : f.type} name={f.name} required={f.required} defaultValue={initial} className={input} /></Label>;
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl space-y-4">
      <input type="hidden" name="slug" value={slug} />
      {base.map((h, i) => <input key={i} type="hidden" name="base" value={h} />)}
      <div className={`${card} space-y-4`}>{spec.fields.map((f) => <div key={f.name}>{field(f)}</div>)}</div>
      {error && <p role="alert" className="rounded-xl bg-[#fef2f2] px-4 py-3 text-[#b91c1c]">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {slug && !asking && <button type="button" onClick={() => setAsking(true)} className="rounded-xl px-4 py-2 font-semibold text-[#b91c1c] hover:bg-[#fef2f2]">Hapus {spec.label}</button>}
          {asking && (
            <>
              <span className="text-[#b91c1c]">Hapus {spec.label} ini beserta gambarnya?</span>
              <button type="button" disabled={busy} onClick={remove} className="rounded-xl bg-[#b91c1c] px-4 py-2 font-semibold text-white">Ya, hapus</button>
              <button type="button" onClick={() => setAsking(false)} className="px-2">Tidak</button>
            </>
          )}
        </div>
        <div className="flex gap-2">
          <a href={back} className="rounded-xl border border-[#d9def0] bg-white px-4 py-2 font-semibold text-[#4f46e5]">Batal</a>
          <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#6d5ef8] px-4 py-2 font-semibold text-white disabled:opacity-60">{busy ? 'Menyimpan…' : 'Simpan'}</button>
        </div>
      </div>
    </form>
  );
}
