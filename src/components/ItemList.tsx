import { Rich } from './Text';

interface Item {
  title: string;
  summary: string;
  note: string;
  href?: string;
  active?: boolean;
}

export const ItemList = ({ items }: { items: Item[] }) => (
  <div className="list">
    {items.map((item, i) => {
      const content = (
        <>
          <span className="n">{i + 1}</span>
          <span>
            <b>{item.title}</b>
            <small>
              <Rich text={item.summary} />
            </small>
          </span>
          <em className={item.active ? 'on' : undefined}>{item.note}</em>
        </>
      );
      return item.href ? (
        <a key={item.title} href={item.href}>
          {content}
        </a>
      ) : (
        <div key={item.title}>{content}</div>
      );
    })}
  </div>
);
