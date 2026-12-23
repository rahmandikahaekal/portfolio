import { ProjectDetail } from '../../../../../../_blog/ui';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ branch: string; slug: string }> }) {
  const { branch, slug } = await params;
  return <ProjectDetail branch={branch} slug={slug} />;
}
