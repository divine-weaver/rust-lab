import { code } from '../../../lib/markup';
import type { Message } from '../../../lib/types';

export const HOME = '/home/weaver';
export const START = '/home/weaver/notes';
export const FOLDERS = [
  '/',
  '/home',
  HOME,
  START,
  '/home/weaver/rust',
  '/home/weaver/rust/mysh',
  '/tmp',
  '/etc',
];

export interface MoveFrame extends Message {
  active: 'shell' | 'child';
  shell: { at: string; doing: string };
  child?: { at: string; doing: string };
}

export const MOVES: { label: string; frames: MoveFrame[] }[] = [
  {
    label: 'cd as a builtin',
    frames: [
      {
        active: 'shell',
        shell: { at: HOME, doing: 'read "cd /tmp"' },
        say: 'The shell sees its own builtin. No child is needed.',
      },
      {
        active: 'shell',
        shell: { at: '/tmp', doing: 'called chdir' },
        say: 'It moves itself.',
      },
      {
        active: 'shell',
        shell: { at: '/tmp', doing: 'at the prompt' },
        say: 'The next command starts from `/tmp`. It worked.',
      },
    ],
  },
  {
    label: 'cd as a program',
    frames: [
      {
        active: 'shell',
        shell: { at: HOME, doing: 'read "cd /tmp"' },
        say: 'Say `cd` were a program in `/usr/bin`.',
      },
      {
        active: 'child',
        shell: { at: HOME, doing: 'waiting' },
        child: { at: HOME, doing: 'just forked' },
        say: 'The child starts in the same folder as the shell.',
      },
      {
        active: 'child',
        shell: { at: HOME, doing: 'waiting' },
        child: { at: '/tmp', doing: 'called chdir' },
        say: 'It moves. But it moved **itself**.',
      },
      {
        active: 'shell',
        shell: { at: HOME, doing: 'got status 0' },
        bad: true,
        say: 'The child ends and takes its position with it. The status says success, and your shell never moved.',
      },
    ],
  },
];

export interface WalkFrame extends Message {
  position: string;
}

function expandHome(typed: string): { target: string; frame?: WalkFrame } {
  if (typed === '' || typed === '~') {
    return {
      target: HOME,
      frame: {
        position: HOME,
        say: `${typed ? '`~` alone' : 'No argument'} means HOME. The shell fills that in.`,
      },
    };
  }
  if (typed.startsWith('~/')) {
    const target = `${HOME}/${typed.slice(2)}`;
    return {
      target,
      frame: {
        position: target,
        say: 'The shell swaps `~` for HOME. The kernel only ever sees this path.',
      },
    };
  }
  return { target: typed };
}

export function walkPath(from: string, input: string): WalkFrame[] {
  const { target, frame } = expandHome(input.trim());
  const absolute = target.startsWith('/');
  let position = absolute ? '/' : from;
  const frames: WalkFrame[] = frame ? [frame] : [];
  frames.push({
    position,
    say: absolute
      ? 'It starts with a slash, so the walk starts at the top.'
      : 'No slash in front, so the walk starts where you are.',
  });
  for (const part of target.split('/').filter(Boolean)) {
    if (part === '.') {
      frames.push({ position, say: '`.` is "here". Nothing changes.' });
      continue;
    }
    if (part === '..') {
      position = position.replace(/\/[^/]*$/, '') || '/';
      frames.push({ position, say: '`..` goes one up. At the top it stays at the top.' });
      continue;
    }
    const next = `${position === '/' ? '' : position}/${part}`;
    if (!FOLDERS.includes(next)) {
      frames.push({
        position: next,
        bad: true,
        say: `There is no ${code(next)}. The whole move fails, and you stay in ${code(from)}. There is no half-way.`,
      });
      return frames;
    }
    position = next;
    frames.push({ position, say: `Go into ${code(part)}.` });
  }
  frames.push({ position, say: `Arrived. \`pwd\` now says ${code(position)}.` });
  return frames;
}
