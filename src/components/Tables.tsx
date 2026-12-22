import { Rich } from './Text';

type Rows = [name: string, text: string][];

export const Terms = ({ rows }: { rows: Rows }) => (
  <dl className="kv">
    {rows.map(([name, text]) => (
      <div key={name}>
        <dt>{name}</dt>
        <dd>
          <Rich text={text} />
        </dd>
      </div>
    ))}
  </dl>
);

export const Facts = ({ rows }: { rows: Rows }) => (
  <dl className="kv plain">
    {rows.map(([name, text]) => (
      <div key={name}>
        <dt>
          <Rich text={name} />
        </dt>
        <dd>
          <Rich text={text} />
        </dd>
      </div>
    ))}
  </dl>
);

export const Table = ({ head, rows }: { head: string[]; rows: string[][] }) => (
  <div className="wide">
    <table className="t">
      <thead>
        <tr>
          {head.map((cell) => (
            <th key={cell}>{cell}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell, i) => (
              <td key={head[i]}>
                <Rich text={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const Flow = ({ items }: { items: Rows }) => (
  <div className="flow">
    {items.map(([name, text]) => (
      <div key={name}>
        <b>{name}</b>
        {text}
      </div>
    ))}
  </div>
);
