import { Detail } from '../../../../_blog/lists';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Detail kind="experience" slug={slug} />;
}
