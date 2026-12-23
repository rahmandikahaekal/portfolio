import { ProfileDetail } from '../_ui/ui';

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  return <ProfileDetail saved={!!(await searchParams).saved} />;
}
