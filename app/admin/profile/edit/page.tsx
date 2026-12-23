import { hash, readContent, SaveError } from '../../../../lib/content-store';
import { Shell } from '../../_ui/ui';
import { ProfileForm } from './form';

export const dynamic = 'force-dynamic';

export default async function Page() {
  let raw: string;
  try {
    raw = (await readContent('content/profile.json'))!;
  } catch (error) {
    if (!(error instanceof SaveError)) throw error;
    return <Shell active="Profil" title="Edit profil" actions={null}><p className="rounded-xl bg-[#fef2f2] px-4 py-3 text-[#b91c1c]">{error.message}</p></Shell>;
  }
  return (
    <Shell active="Profil" title="Edit profil" actions={null}>
      <ProfileForm profile={JSON.parse(raw)} base={hash(raw)} />
    </Shell>
  );
}
