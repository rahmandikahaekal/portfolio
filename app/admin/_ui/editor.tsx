/* Memuat isi terbaru satu entri (atau form kosong) lalu menampilkan formnya. */
import { notFound } from 'next/navigation';
import { entryFiles, isKind, isSlug, schema } from '../../../lib/admin-schema';
import { hash, readContent, SaveError } from '../../../lib/content-store';
import { reader } from '../../../lib/reader';
import { EntryForm } from './entry-form';
import { Shell } from './ui';

export async function Editor({ kind, slug = '' }: { kind: string; slug?: string }) {
  if (!isKind(kind) || (slug && !isSlug(slug))) notFound();
  const spec = schema[kind];
  const title = `${slug ? 'Edit' : 'Tambah'} ${spec.label}`;
  let raw: (string | null)[] = [];
  if (slug) {
    try {
      raw = await Promise.all(entryFiles(kind, slug).all.map((f) => readContent(f)));
    } catch (error) {
      if (!(error instanceof SaveError)) throw error;
      return <Shell active={spec.menu} title={title} actions={null}><p className="rounded-xl bg-[#fef2f2] px-4 py-3 text-[#b91c1c]">{error.message}</p></Shell>;
    }
    if (raw[0] === null) notFound();
  }
  const works = kind === 'projects' ? (await reader.collections.experience.all()).map(({ slug, entry }): [string, string] => [slug, `${entry.role.id || slug} – ${entry.company}`]) : [];
  return (
    <Shell active={spec.menu} title={title} actions={null}>
      <EntryForm kind={kind} slug={slug} values={raw[0] ? JSON.parse(raw[0]) : {}} docs={{ en: raw[1] ?? '', id: raw[2] ?? '' }} base={slug ? raw.map(hash) : []} works={works} />
    </Shell>
  );
}
