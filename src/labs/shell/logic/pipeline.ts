import type { Message } from '../../../lib/types';
import { type Fd, fd, type Process } from './fds';

export const PIPE_KIB = 64;

export interface PipelineFrame extends Message {
  shell: Fd[];
  first?: Process;
  second?: Process;
  kib: number;
  screen: string;
}

const TERMINAL = 'terminal';
const READ = 'pipe, read end';
const WRITE = 'pipe, write end';
const STANDARD = [fd(0, TERMINAL), fd(1, TERMINAL), fd(2, TERMINAL)];
const READER = fd(3, READ, true);
const WRITER = fd(4, WRITE, true);
const ENDED: Process = { name: 'ended', fds: [] };

const writing = (name: string): Process => ({
  name,
  fds: [fd(0, TERMINAL), fd(1, WRITE, true), fd(2, TERMINAL)],
});
const reading = (name: string): Process => ({
  name,
  fds: [fd(0, READ, true), fd(1, TERMINAL), fd(2, TERMINAL)],
});

const planned = (screen: string): PipelineFrame[] => [
  {
    shell: STANDARD,
    kib: 0,
    screen,
    say: 'Two tickets. The shell plans one pipe between them.',
  },
  {
    shell: [...STANDARD, READER, WRITER],
    kib: 0,
    screen,
    say: 'The shell makes the pipe. Both ends are in the shell for now: 3 to read, 4 to write.',
  },
];

const COUNT = '$ ls | wc -l\n';
const SEQ = '$ seq 100000 | tail -n 1\n';

export const PIPELINES: { label: string; frames: PipelineFrame[] }[] = [
  {
    label: 'The right way',
    frames: [
      ...planned(COUNT),
      {
        shell: [...STANDARD, READER],
        first: writing('ls'),
        kib: 0,
        screen: COUNT,
        say: "It starts `ls` with the writing end as its output. The shell's own copy is dropped at once.",
      },
      {
        shell: STANDARD,
        first: writing('ls'),
        second: reading('wc -l'),
        kib: 0,
        screen: COUNT,
        say: 'It starts `wc` with the reading end as its input, and drops that copy too. The shell now holds nothing. Both programs run at the same time.',
      },
      {
        shell: STANDARD,
        first: writing('ls'),
        second: reading('wc -l'),
        kib: 1,
        screen: COUNT,
        say: '`ls` writes, `wc` reads and counts.',
      },
      {
        shell: STANDARD,
        first: ENDED,
        second: reading('wc -l'),
        kib: 0,
        screen: COUNT,
        say: '`ls` ends. The kernel closes its copy. That was the last writing end.',
      },
      {
        shell: STANDARD,
        first: ENDED,
        second: ENDED,
        kib: 0,
        screen: `${COUNT}12\n$ `,
        say: '`wc` reads the end of the input, prints 12 and ends. The shell waited for both. Done.',
      },
    ],
  },
  {
    label: 'You keep a writing end',
    frames: [
      ...planned(COUNT),
      {
        shell: [...STANDARD, READER, WRITER],
        first: writing('ls'),
        kib: 0,
        screen: COUNT,
        say: '`ls` starts. The shell still has its own writing end in 4.',
      },
      {
        shell: [...STANDARD, WRITER],
        first: writing('ls'),
        second: reading('wc -l'),
        kib: 1,
        screen: COUNT,
        say: '`wc` starts. Everything looks fine, and data flows.',
      },
      {
        shell: [...STANDARD, WRITER],
        first: ENDED,
        second: reading('wc -l'),
        kib: 0,
        screen: COUNT,
        say: '`ls` ends. There is still one writing end left. Whose?',
      },
      {
        shell: [...STANDARD, WRITER],
        first: ENDED,
        second: reading('wc -l (asleep)'),
        kib: 0,
        screen: COUNT,
        bad: true,
        say: 'Yours. `wc` waits for more data, because a writer still exists. The shell waits for `wc`. Nobody will ever move again. This is a deadlock.',
      },
    ],
  },
  {
    label: 'You wait too early',
    frames: [
      ...planned(SEQ),
      {
        shell: [...STANDARD, READER],
        first: writing('seq 100000'),
        kib: 0,
        screen: SEQ,
        say: 'A command with a lot of output. The shell starts it, and then waits for it to finish before starting `tail`.',
      },
      {
        shell: [...STANDARD, READER],
        first: writing('seq 100000'),
        kib: 32,
        screen: SEQ,
        say: 'It writes. Nobody reads, so the pipe fills up.',
      },
      {
        shell: [...STANDARD, READER],
        first: writing('seq 100000 (asleep)'),
        kib: PIPE_KIB,
        screen: SEQ,
        bad: true,
        say: "64 KiB, the pipe is full. The kernel puts `seq` to sleep until someone reads. The only reader would be `tail`, and the shell won't start it before `seq` ends. Deadlock again, for a different reason.",
      },
    ],
  },
];

export const writingEnds = (frame: PipelineFrame): number =>
  [...frame.shell, ...(frame.first?.fds ?? []), ...(frame.second?.fds ?? [])].filter(
    (row) => row.to === WRITE,
  ).length;
