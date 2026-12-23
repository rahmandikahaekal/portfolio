import { ProjectList } from '../../../../_blog/ui';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ branch: string }> }) {
  return <ProjectList branch={(await params).branch} />;
}
