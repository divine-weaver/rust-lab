import type { Message } from '../../../lib/types';
import { type Fd, fd, type Process } from './fds';

export interface RedirectFrame extends Message {
  shell: Fd[];
  child?: Process;
  screen: string;
  content: string;
}

interface Setup {
  line: string;
  fd: 1 | 2;
  file: string;
  append?: boolean;
  before: string;
  out: string;
  err: string;
}

const TERMINAL = 'terminal';
const STANDARD = [fd(0, TERMINAL), fd(1, TERMINAL), fd(2, TERMINAL)];

function redirectFrames(setup: Setup): RedirectFrame[] {
  const { line, file, append = false } = setup;
  const program = line.split(' ')[0] ?? '';
  const typed = `$ ${line}\n`;
  const opened = append ? setup.before : '';
  const toFile = setup.fd === 1 ? setup.out : setup.err;
  const toScreen = setup.fd === 1 ? setup.err : setup.out;
  const moved = (hot: boolean) =>
    STANDARD.map((row) => (row.n === setup.fd ? fd(row.n, file, hot) : row));
  const before = { screen: typed, content: opened };
  return [
    {
      ...before,
      shell: STANDARD,
      content: setup.before,
      say: `The shell read the line: run something, and send descriptor ${setup.fd} to \`${file}\`.`,
    },
    {
      ...before,
      shell: [...STANDARD, fd(3, file, true)],
      say: append
        ? 'The shell opens the file for adding. It gets the lowest free number, 3. The old content stays.'
        : 'The shell opens the file. It gets the lowest free number, 3. **The file is emptied right now**, before anything runs.',
    },
    {
      ...before,
      shell: [...STANDARD, fd(3, file)],
      child: { name: 'mysh (a copy)', fds: [...STANDARD, fd(3, file, true)] },
      say: 'Fork. The child gets a copy of the whole table, so its 3 is the same open file.',
    },
    {
      ...before,
      shell: [...STANDARD, fd(3, file)],
      child: { name: 'mysh (a copy)', fds: [...moved(true), fd(3, file, true)] },
      say: `In the child, 3 is copied over ${setup.fd}. This is the \`dup2\` system call. Now ${setup.fd} leads to the file.`,
    },
    {
      ...before,
      shell: STANDARD,
      child: { name: program, fds: moved(false) },
      say: 'The extra 3 is closed on both sides, and exec loads the program. Exec keeps the table, so the program starts with the pipes already moved.',
    },
    {
      shell: STANDARD,
      child: { name: program, fds: moved(true) },
      screen: typed + toScreen,
      content: opened + toFile,
      say: `The program writes to 1 and 2 as always. What went to ${setup.fd} is in the file.${toScreen ? ' The other one still reaches the screen.' : ''}`,
    },
    {
      shell: STANDARD,
      screen: `${typed}${toScreen}$ `,
      content: opened + toFile,
      say: "The child ended. The shell's own table never changed for 0, 1 and 2, so the next command prints to the screen again.",
    },
  ];
}

const LISTING = 'Cargo.toml  src\n';
const COMPLAINT = "ls: cannot access '/nope'\n";
const SETUPS: Setup[] = [
  { line: 'ls > out.txt', fd: 1, file: 'out.txt', before: '(old text)\n', out: LISTING, err: '' },
  {
    line: 'ls >> log.txt',
    fd: 1,
    file: 'log.txt',
    append: true,
    before: 'monday\n',
    out: LISTING,
    err: '',
  },
  {
    line: 'ls src /nope 2> err.txt',
    fd: 2,
    file: 'err.txt',
    before: '',
    out: 'src:\nmain.rs\n',
    err: COMPLAINT,
  },
  {
    line: 'ls /nope > out.txt',
    fd: 1,
    file: 'out.txt',
    before: '(old text)\n',
    out: '',
    err: COMPLAINT,
  },
];

export const REDIRECTS = SETUPS.map((setup) => ({
  line: setup.line,
  file: setup.file,
  frames: redirectFrames(setup),
}));
