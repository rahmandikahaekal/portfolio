'use client';
/* eslint-disable @next/next/no-img-element, @next/next/no-html-link-for-pages */
import { useState, type FormEvent } from 'react';

type Bi = { en: string; id: string };
export type Profile = { name: string; role: Bi; tagline: Bi; about: Bi; location: string; showBadge: boolean; badge: Bi; photo: string | null; email: string; resumeUrl: string | null; socials: { label: string; url: string }[] };

const input = 'w-full rounded-xl border border-[#d9def0] bg-white px-3 py-2 text-sm outline-none focus:border-[#4f46e5]';
const card = 'rounded-2xl border border-[#e6e9f4] bg-white p-5';
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block"><span className="mb-1 block text-xs font-semibold text-[#5b6079]">{label}</span>{children}</label>
);

export function ProfileForm({ profile, base }: { profile: Profile; base: string }) {
  const [socials, setSocials] = useState(() => profile.socials.map((s, i) => ({ ...s, key: i })));
  const [preview, setPreview] = useState(profile.photo);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/admin/profile/save', { method: 'POST', body: new FormData(event.currentTarget) });
      const json = await res.json();
      if (json.ok) return location.assign('/admin/profile?saved=1');
      setError(json.error);
    } catch {
      setError('Gagal menghubungi server. Coba lagi.');
    }
    setBusy(false);
  }

  const both = (key: 'role' | 'tagline' | 'about' | 'badge', label: string, rows = 0) => (
    <div className="grid gap-3 sm:grid-cols-2">
      {(['id', 'en'] as const).map((lang) => (
        <Field key={lang} label={`${label} (${lang === 'id' ? 'Indonesia' : 'English'})`}>
          {rows
            ? <textarea name={`${key}.${lang}`} rows={rows} defaultValue={profile[key][lang]} className={input} />
            : <input name={`${key}.${lang}`} defaultValue={profile[key][lang]} className={input} />}
        </Field>
      ))}
    </div>
  );

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl space-y-4">
      <input type="hidden" name="base" value={base} />
      <div className={`${card} space-y-3`}>
        <div className="flex flex-wrap items-center gap-4">
          {preview && <img src={preview} alt="" className="h-24 w-24 rounded-2xl object-cover" />}
          <Field label="Foto profil (JPG, PNG, WebP, maks. 4 MB)">
            <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="text-sm" onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : profile.photo); }} />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nama"><input name="name" required defaultValue={profile.name} className={input} /></Field>
          <Field label="Lokasi"><input name="location" defaultValue={profile.location} className={input} /></Field>
          <Field label="Email (tampil di situs publik)"><input type="email" name="email" defaultValue={profile.email} className={input} /></Field>
          <Field label="Link CV / Resume"><input type="url" name="resumeUrl" defaultValue={profile.resumeUrl ?? ''} className={input} /></Field>
        </div>
      </div>
      <div className={`${card} space-y-3`}>
        {both('role', 'Peran / Jabatan')}
        {both('tagline', 'Tagline', 2)}
        {both('about', 'Tentang saya', 7)}
        {both('badge', 'Badge status')}
        <label className="flex items-center gap-2"><input type="checkbox" name="showBadge" defaultChecked={profile.showBadge} /> Tampilkan badge status</label>
      </div>
      <div className={`${card} space-y-2`}>
        <p className="text-xs font-semibold text-[#5b6079]">Sosial media</p>
        {socials.map((s) => (
          <div key={s.key} className="flex flex-wrap gap-2 sm:flex-nowrap">
            <input name="social.label" aria-label="Nama sosial media" placeholder="Nama" defaultValue={s.label} className={`${input} sm:w-48`} />
            <input name="social.url" aria-label="URL sosial media" placeholder="https://" defaultValue={s.url} className={input} />
            <button type="button" onClick={() => setSocials(socials.filter((x) => x.key !== s.key))} className="rounded-xl px-3 text-[#b91c1c] hover:bg-[#fef2f2]">Hapus</button>
          </div>
        ))}
        <button type="button" onClick={() => setSocials([...socials, { label: '', url: '', key: Date.now() }])} className="font-semibold text-[#4f46e5]">+ Tambah</button>
      </div>
      {error && <p role="alert" className="rounded-xl bg-[#fef2f2] px-4 py-3 text-[#b91c1c]">{error}</p>}
      <div className="flex justify-end gap-2">
        <a href="/admin/profile" className="rounded-xl border border-[#d9def0] bg-white px-4 py-2 font-semibold text-[#4f46e5]">Batal</a>
        <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#6d5ef8] px-4 py-2 font-semibold text-white disabled:opacity-60">{busy ? 'Menyimpan…' : 'Simpan'}</button>
      </div>
    </form>
  );
}
