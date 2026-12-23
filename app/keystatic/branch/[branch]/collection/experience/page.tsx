import { List } from '../../../../_blog/lists';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ branch: string }> }) {
  const { branch } = await params;
  return <List kind="experience" branch={branch} />;
}
