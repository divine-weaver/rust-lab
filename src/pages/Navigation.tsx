import { pathTo } from '../lib/route';

interface Link {
  label: string;
  href: string;
}

export const Crumb = ({ links, here }: { links: Link[]; here: string }) => (
  <p className="crumb">
    {[{ label: 'Rust lab', href: pathTo() }, ...links].map((link) => (
      <span key={link.href}>
        <a href={link.href}>{link.label}</a>
        {' / '}
      </span>
    ))}
    {here}
  </p>
);

export const Foot = ({ back, next }: { back?: Link; next?: Link }) => (
  <nav className="foot">
    <span>{back && <a href={back.href}>{back.label}</a>}</span>
    <span>{next && <a href={next.href}>{next.label}</a>}</span>
  </nav>
);
