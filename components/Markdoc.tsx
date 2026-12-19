import Markdoc, { type Node } from '@markdoc/markdoc';
import React from 'react';

export default function MarkdocContent({ node }: { node: unknown }) {
  const tree = Markdoc.transform(node as Node);
  return <div className="prose-md">{Markdoc.renderers.react(tree, React)}</div>;
}
