import { expect, test } from 'bun:test';

import { endInput, enterLine, type LoopOptions, startLoop } from '../src/labs/shell/logic/loop';

const good: LoopOptions = { flush: true, fresh: true, stopAtEnd: true };
const play = (options: LoopOptions, ...lines: string[]) =>
  lines.reduce((state, line) => enterLine(state, line, options), startLoop(options));

test('answers each line and leaves on exit', () => {
  const state = play(good, 'hi', '', 'exit');
  expect(state.screen).toBe('$ hi\nhi: command not found\n$ \n$ exit\n');
  expect(state.done).toBe(true);
});

test('without a flush the prompt shows up one round late', () => {
  const options = { ...good, flush: false };
  expect(startLoop(options).screen).toBe('');
  expect(play(options, 'hi')).toMatchObject({
    screen: 'hi\n$ hi: command not found\n',
    buffer: '$ ',
    bad: true,
  });
});

test('without a fresh String the old line is still there', () => {
  const state = play({ ...good, fresh: false }, 'ls', 'pwd');
  expect(state.line).toBe('ls\npwd\n');
  expect(state.screen).toContain('ls\npwd: command not found');
});

test('0 bytes ends the loop, or spins it when ignored', () => {
  expect(endInput(startLoop(good), good)).toMatchObject({ done: true, bad: false });
  const ignoring = { ...good, stopAtEnd: false };
  expect(endInput(startLoop(ignoring), ignoring).screen).toContain('$ $ $');
});
