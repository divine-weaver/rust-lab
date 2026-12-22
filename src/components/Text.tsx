import { Fragment, type ReactNode } from 'react';

import { type Inline, parseMarkup } from '../lib/markup';
import type { Message } from '../lib/types';

function renderInline(node: Inline, key: number): ReactNode {
  switch (node.kind) {
    case 'text':
      return <Fragment key={key}>{node.text}</Fragment>;
    case 'code':
      return <code key={key}>{node.text}</code>;
    case 'bold':
      return <b key={key}>{node.children.map(renderInline)}</b>;
    case 'link':
      return (
        <a key={key} href={node.href}>
          {node.children.map(renderInline)}
        </a>
      );
  }
}

export const Rich = ({ text }: { text: string }) => parseMarkup(text).map(renderInline);

export const P = ({ text, note = false }: { text: string; note?: boolean }) => (
  <p className={note ? 'mute small' : undefined}>
    <Rich text={text} />
  </p>
);

export const Status = ({ message }: { message: Message }) => (
  <p className={message.bad ? 'status bad' : 'status'} role="status">
    <Rich text={message.say} />
  </p>
);

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2>{title}</h2>
    {children}
  </section>
);

export const Code = ({ children }: { children: string }) => <pre>{children}</pre>;

export const Sentences = ({ children }: { children: string }) => (
  <pre className="say">{children}</pre>
);
