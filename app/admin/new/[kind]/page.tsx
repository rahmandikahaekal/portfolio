import { Editor } from '../../_ui/editor';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ kind: string }> }) {
  return <Editor kind={(await params).kind} />;
}
