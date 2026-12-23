import { Detail } from '../../../../../../_blog/lists';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ branch: string, slug: string }> }) {
  const { branch, slug } = await params;
  return <Detail kind="experience" branch={branch} slug={slug} />;
}
