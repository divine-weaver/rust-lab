import { describe, expect, test } from 'bun:test';

import { HOME, START, walkPath } from '../src/labs/shell/logic/folders';
import { type HistoryAction, historyReducer, startHistory } from '../src/labs/shell/logic/history';
import { followLine } from '../src/labs/shell/logic/machine';
import { DISK, searchPath } from '../src/labs/shell/logic/path-search';
import { PIPELINES, writingEnds } from '../src/labs/shell/logic/pipeline';
import { REDIRECTS } from '../src/labs/shell/logic/redirect';
import { readTicket } from '../src/labs/shell/logic/ticket';

describe('searchPath', () => {
  const folders = Object.keys(DISK);
  const found = (path: string[], name: string) =>
    searchPath(path, name)
      .at(-1)
      ?.checked.find((item) => item.hit)?.path;

  test('skips folders and files without an execute bit', () => {
    expect(found(folders, 'notes')).toBe('/opt/tools/notes');
    expect(found(folders, 'deploy')).toBe('/usr/bin/deploy');
    expect(found(folders, 'nope')).toBeUndefined();
  });

  test('a writable folder in front wins', () => {
    expect(found(folders, 'ls')).toBe('/usr/bin/ls');
    expect(found(['/tmp/drop', ...folders], 'ls')).toBe('/tmp/drop/ls');
  });
});

describe('walkPath', () => {
  test.each([
    ['', HOME],
    ['~', HOME],
    ['~/rust', '/home/weaver/rust'],
    ['../rust/./mysh', '/home/weaver/rust/mysh'],
    ['../../../../..', '/'],
    ['/tmp/', '/tmp'],
  ])('%p arrives', (input, position) => {
    expect(walkPath(START, input).at(-1)).toMatchObject({ position });
  });

  test('fails as a whole when one part is missing', () => {
    expect(walkPath(START, 'nope/deeper').at(-1)).toMatchObject({ bad: true });
  });
});

describe('descriptors', () => {
  test("a redirect never changes the shell's own 0, 1 and 2", () => {
    for (const { frames } of REDIRECTS) {
      for (const { shell } of frames) {
        expect(shell.slice(0, 3).every((row) => row.to === 'terminal')).toBe(true);
      }
    }
  });

  test('a pipeline ends only when no writing end is left', () => {
    const last = PIPELINES.map(({ frames }) => frames.at(-1)).filter((frame) => !!frame);
    expect(last.map((frame) => [!!frame.bad, writingEnds(frame)])).toEqual([
      [false, 0],
      [true, 1],
      [true, 1],
    ]);
  });
});

describe('history', () => {
  const play = (...actions: (HistoryAction | HistoryAction['type'])[]) =>
    actions.reduce(
      (state, action) =>
        historyReducer(
          state,
          typeof action === 'string' ? ({ type: action } as HistoryAction) : action,
        ),
      startHistory,
    );
  const typed = (text: string): HistoryAction => ({ type: 'type', text });

  test('keeps the half-written line while you look back', () => {
    expect(play(typed('half'), 'up', 'up', 'up').input).toBe('ls -l');
    expect(play(typed('half'), 'up', 'up', 'down', 'down').input).toBe('half');
  });

  test('appending twice writes new entries once', () => {
    expect(play(typed('one'), 'enter', 'append', 'append').file).toEqual([
      'ls -l',
      'cd /tmp',
      'one',
    ]);
  });

  test('a restart loses what was not saved', () => {
    const state = play(typed('one'), 'enter', 'restart');
    expect(state.entries).not.toContain('one');
    expect(state.bad).toBe(true);
  });
});

test('readTicket picks the variant from the first word', () => {
  expect(readTicket('echo a   b')).toMatchObject({ variant: 'Echo', output: 'a b' });
  expect(readTicket('type nope').output).toBe('nope: not found');
  expect(readTicket('ls -l').variant).toBe('Program');
  expect(readTicket('  ').variant).toBe('None');
});

describe('followLine', () => {
  test.each<[string, string, [string, string][]]>([
    ['cat names.txt | sort | head -n 2', 'admin\nroot\n', []],
    ['cat names.txt | grep root | wc -l', '2\n', []],
    ['nope | wc -l', 'nope: command not found\n0\n', []],
    [`echo "a > b" 'c | d'`, 'a > b c | d\n', []],
    ['grep open notes.txt > o', '', [['o', 'port 22 open\nport 80 open\n']]],
    ['sort names.txt > names.txt', '', [['names.txt', '']]],
    ['cat nope 2> e | wc -l', '0\n', [['e', 'cat: nope: No such file or directory\n']]],
  ])('%p', (line, screen, changed) => {
    expect(followLine(line)).toMatchObject({ screen, changed });
  });

  test('stops at a bad line without running anything', () => {
    expect(followLine('ls |').stages).toBeUndefined();
    expect(followLine('').commands).toBeUndefined();
  });
});
