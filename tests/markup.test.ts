import { describe, expect, test } from 'bun:test';

import { code, parseMarkup } from '../src/lib/markup';

describe('parseMarkup', () => {
  test('keeps plain text whole', () => {
    expect(parseMarkup('a * b')).toEqual([{ kind: 'text', text: 'a * b' }]);
  });

  test('reads code inside bold', () => {
    expect(parseMarkup('**`~` alone**')).toEqual([
      {
        kind: 'bold',
        children: [
          { kind: 'code', text: '~' },
          { kind: 'text', text: ' alone' },
        ],
      },
    ]);
  });

  test('reads links, but only to http addresses', () => {
    expect(parseMarkup('[docs](https://example.com)')).toEqual([
      { kind: 'link', href: 'https://example.com', children: [{ kind: 'text', text: 'docs' }] },
    ]);
    expect(parseMarkup('[x](javascript:alert)')[0]?.kind).toBe('text');
  });

  test.each(['x', '`', 'a``b', '**not bold**', '[a](https://b)'])('code(%p) survives', (text) => {
    expect(parseMarkup(code(text))).toEqual([{ kind: 'code', text }]);
  });
});
