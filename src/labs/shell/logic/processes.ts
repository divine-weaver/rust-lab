import type { Message } from '../../../lib/types';

export interface ProcessFrame extends Message {
  active: 'shell' | 'child';
  doing: string;
  child?: { running: string; doing: string; look?: 'off' | 'err' };
  screen: string;
  cursor?: boolean;
}

const start: ProcessFrame = {
  active: 'shell',
  doing: 'waiting for a line',
  screen: '$ ',
  cursor: true,
  say: 'One process. You are about to type a command.',
};

const fork = (line: string): ProcessFrame => ({
  active: 'shell',
  doing: 'fork',
  child: { running: 'mysh (a copy)', doing: 'just born' },
  screen: `$ ${line}\n`,
  say: '**Fork.** The kernel makes a copy of your shell: same code, same open files, same folder. Only the pid is different.',
});

const LISTING = 'Cargo.toml  src\n';
const COMPLAINT = "ls: cannot access '/nope'\n";

export const RUNS: { label: string; frames: ProcessFrame[] }[] = [
  {
    label: 'It works',
    frames: [
      start,
      fork('ls'),
      {
        active: 'child',
        doing: 'waiting',
        child: { running: 'ls', doing: 'exec replaced mysh' },
        screen: '$ ls\n',
        say: '**Exec.** The child throws away its copy of your shell and loads `ls` in its place. The pid stays, and so do the open files. That is why its output reaches your screen.',
      },
      {
        active: 'child',
        doing: 'waiting',
        child: { running: 'ls', doing: 'printing' },
        screen: `$ ls\n${LISTING}`,
        say: '`ls` does its job. Your shell sleeps in `wait`.',
      },
      {
        active: 'child',
        doing: 'waiting',
        child: { running: '(ended)', doing: 'left the number 0', look: 'off' },
        screen: `$ ls\n${LISTING}`,
        say: 'The child is gone. Only its exit status is left, in the kernel.',
      },
      {
        active: 'shell',
        doing: 'got status 0',
        screen: `$ ls\n${LISTING}$ `,
        cursor: true,
        say: '**Wait** returns with the 0, and the kernel forgets the child. Next prompt.',
      },
    ],
  },
  {
    label: 'It exits with 2',
    frames: [
      start,
      fork('ls /nope'),
      {
        active: 'child',
        doing: 'waiting',
        child: { running: 'ls', doing: 'exec replaced mysh' },
        screen: '$ ls /nope\n',
        say: "Exec works. `ls` exists, so from the shell's view all is well.",
      },
      {
        active: 'child',
        doing: 'waiting',
        child: { running: 'ls', doing: 'complaining' },
        screen: `$ ls /nope\n${COMPLAINT}`,
        say: "`ls` itself prints the complaint. Your shell didn't write that line.",
      },
      {
        active: 'shell',
        doing: 'got status 2',
        screen: `$ ls /nope\n${COMPLAINT}$ `,
        cursor: true,
        say: 'You get `Ok(status)` with code 2. Not a Rust error. Carry on.',
      },
    ],
  },
  {
    label: "It can't start",
    frames: [
      start,
      fork('./broken'),
      {
        active: 'child',
        doing: 'waiting to hear if it worked',
        child: { running: 'mysh (a copy)', doing: 'exec failed', look: 'err' },
        screen: '$ ./broken\n',
        say: "Exec fails, for example because the file isn't executable. The child is still a copy of your shell, so it reports the error to its parent and leaves.",
      },
      {
        active: 'shell',
        doing: 'got an Err',
        screen: '$ ./broken\nPermission denied\n$ ',
        cursor: true,
        say: 'Rust turns that report into `Err`. No program ever ran, so there is no status. This is the arm where your shell prints the message.',
      },
    ],
  },
  {
    label: 'You forget to wait',
    frames: [
      start,
      fork('ls'),
      {
        active: 'shell',
        doing: 'already at the next prompt',
        child: { running: 'ls', doing: 'still loading' },
        screen: '$ ls\n$ ',
        cursor: true,
        bad: true,
        say: 'You used `spawn` and went on. The prompt is printed before `ls` has even started.',
      },
      {
        active: 'child',
        doing: 'waiting for a line',
        child: { running: 'ls', doing: 'printing' },
        screen: `$ ls\n$ ${LISTING}`,
        cursor: true,
        bad: true,
        say: 'Now the output lands on top of your prompt.',
      },
      {
        active: 'shell',
        doing: 'waiting for a line',
        child: { running: '(ended)', doing: 'a zombie: nobody took its status', look: 'err' },
        screen: `$ ls\n$ ${LISTING}`,
        cursor: true,
        bad: true,
        say: 'The child ended, but nobody called `wait`, so the kernel keeps its status. That leftover is a zombie. `ps` shows it as `<defunct>` until your shell waits or ends.',
      },
    ],
  },
];
