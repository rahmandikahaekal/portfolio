import { PostDetail } from '../../../../_blog/ui';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <PostDetail slug={(await params).slug} />;
}
