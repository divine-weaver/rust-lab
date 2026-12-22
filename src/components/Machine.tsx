import type { ReactNode } from 'react';

export const Terminal = ({ text, cursor = false }: { text: string; cursor?: boolean }) => (
  <pre className="term">
    {text}
    {cursor && <i> </i>}
  </pre>
);

type Look = 'on' | 'off' | 'err';

interface CardProps {
  title: string;
  look?: Look | false;
  children: ReactNode;
}

export const Card = ({ title, look, children }: CardProps) => (
  <div className={look ? `card ${look}` : 'card'}>
    <b>{title}</b>
    {children}
  </div>
);

interface Row {
  name: ReactNode;
  value: ReactNode;
  hot?: boolean;
}

export const RowTable = ({ rows, wide = false }: { rows: Row[]; wide?: boolean }) => (
  <table className={wide ? 'spread' : undefined}>
    <tbody>
      {rows.map((row, i) => (
        <tr key={i} className={row.hot ? 'hot' : undefined}>
          <td>{row.name}</td>
          <td>{row.value}</td>
        </tr>
      ))}
    </tbody>
  </table>
);

interface FdCardProps {
  title: string;
  name: string;
  fds: { n: number; to: string; hot?: boolean }[];
  look?: Look | false;
}

export const FdCard = ({ title, name, fds, look }: FdCardProps) => (
  <Card title={title} look={look}>
    <span className="mute">{name}</span>
    <RowTable rows={fds.map((fd) => ({ name: fd.n, value: fd.to, hot: fd.hot }))} />
  </Card>
);

interface CellsProps {
  text: string;
  look?: (index: number, char: string) => string | undefined;
}

const VISIBLE: Record<string, string> = { ' ': '·', '\n': '\\n' };

export const Cells = ({ text, look }: CellsProps) => (
  <div className="cells">
    {text === '' && <span className="mute small">empty</span>}
    {text.split('').map((char, i) => (
      <b key={i} className={look?.(i, char)}>
        {VISIBLE[char] ?? char}
      </b>
    ))}
  </div>
);

interface ChipsProps {
  items: { text: string; look?: 'on' | 'off' | 'bad' }[];
  empty: string;
}

export const Chips = ({ items, empty }: ChipsProps) => (
  <div className="chips">
    {items.length === 0 && <span className="mute small">{empty}</span>}
    {items.map((item, i) => (
      <span key={i} className={item.look ? `chip ${item.look}` : 'chip'}>
        {item.text}
      </span>
    ))}
  </div>
);
