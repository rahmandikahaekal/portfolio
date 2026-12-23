import { ProjectDetail } from '../../_ui/ui';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <ProjectDetail slug={(await params).slug} />;
}
