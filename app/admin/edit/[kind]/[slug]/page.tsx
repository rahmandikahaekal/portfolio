import { Editor } from '../../../_ui/editor';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ kind: string; slug: string }> }) {
  const { kind, slug } = await params;
  return <Editor kind={kind} slug={slug} />;
}
