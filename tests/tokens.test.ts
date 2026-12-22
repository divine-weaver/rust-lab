import { describe, expect, test } from 'bun:test';

import { groupCommands, readTokens } from '../src/labs/shell/logic/tokens';

const read = (line: string) => {
  const { tokens, error } = readTokens(line);
  return error ?? tokens.map((token) => (token.kind === 'word' ? token.text : `<${token.text}>`));
};
const group = (line: string) => groupCommands(readTokens(line).tokens);

describe('readTokens', () => {
  test.each<[string, string[]]>([
    ['', []],
    ["echo 'a   b'", ['echo', 'a   b']],
    [`echo 'a'b"c"`, ['echo', 'abc']],
    ['echo "" x', ['echo', '', 'x']],
    ['echo a\\ b', ['echo', 'a b']],
    ["echo 'a\\b'", ['echo', 'a\\b']],
    ['echo "say \\"hi\\""', ['echo', 'say "hi"']],
    ['echo "a\\n"', ['echo', 'a\\n']],
    ['a 2>b', ['a', '<2>>', 'b']],
    ['a 2 >b', ['a', '2', '<1>>', 'b']],
    ['a "2">b', ['a', '2', '<1>>', 'b']],
    ['a>>b|c', ['a', '<1>>>', 'b', '<|>', 'c']],
    ['echo "a > b | c"', ['echo', 'a > b | c']],
  ])('%p', (line, words) => {
    expect(read(line)).toEqual(words);
  });

  test.each([
    ["echo 'oops", 'single quotes'],
    ['echo "oops', 'double quotes'],
    ['echo \\', 'backslash'],
  ])('refuses %p', (line, reason) => {
    expect(read(line)).toContain(reason);
  });
});

describe('groupCommands', () => {
  test('moves file names out of the arguments', () => {
    expect(group('sort < 2> err names | head')).toEqual({
      commands: [
        { words: ['sort', '<', 'names'], redirects: [{ fd: 2, append: false, file: 'err' }] },
        { words: ['head'], redirects: [] },
      ],
    });
  });

  test.each([
    ['ls |', 'after the last |'],
    ['| wc', 'before a |'],
    ['ls | | wc', 'before a |'],
    ['echo >', 'no file name'],
    ['> out', 'no command'],
  ])('refuses %p', (line, reason) => {
    expect(group(line)).toEqual({ error: expect.stringContaining(reason) });
  });
});
