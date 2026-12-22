export type Inline =
  | { kind: 'text' | 'code'; text: string }
  | { kind: 'bold'; children: Inline[] }
  | { kind: 'link'; href: string; children: Inline[] };

const PATTERN = /(`+)([\s\S]+?)\1(?!`)|\*\*([\s\S]+?)\*\*|\[([^\]]+)\]\((https?:[^)]+)\)/g;

export function parseMarkup(source: string): Inline[] {
  const out: Inline[] = [];
  let at = 0;
  for (const match of source.matchAll(PATTERN)) {
    if (match.index > at) out.push({ kind: 'text', text: source.slice(at, match.index) });
    const [whole, fence, code, bold, label, href] = match;
    if (fence && code !== undefined) {
      out.push({ kind: 'code', text: fence.length > 1 ? code.replace(/^ | $/g, '') : code });
    } else if (bold !== undefined) {
      out.push({ kind: 'bold', children: parseMarkup(bold) });
    } else if (label !== undefined && href !== undefined) {
      out.push({ kind: 'link', href, children: parseMarkup(label) });
    }
    at = match.index + whole.length;
  }
  if (at < source.length) out.push({ kind: 'text', text: source.slice(at) });
  return out;
}

export function code(text: string): string {
  const longest = Math.max(0, ...[...text.matchAll(/`+/g)].map((run) => run[0].length));
  if (longest === 0) return `\`${text}\``;
  const fence = '`'.repeat(longest + 1);
  return `${fence} ${text} ${fence}`;
}
