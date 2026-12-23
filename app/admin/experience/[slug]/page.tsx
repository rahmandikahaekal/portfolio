import { Detail } from '../../_ui/lists';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <Detail kind="experience" slug={(await params).slug} />;
}
