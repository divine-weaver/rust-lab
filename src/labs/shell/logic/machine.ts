import { type Fd, fd } from './fds';
import { type Command, groupCommands, readTokens, type Token } from './tokens';

const BUILTINS = ['exit', 'echo', 'type', 'pwd', 'cd', 'history'];
const PROGRAMS = ['ls', 'cat', 'grep', 'wc', 'sort', 'head'];
const DISK: Record<string, string> = {
  'names.txt': 'weaver\nroot\nadmin\nroot\n',
  'notes.txt': 'port 22 open\nport 80 open\nport 443 closed\n',
};

type Files = Record<string, string>;
interface Output {
  out: string;
  err: string;
}

export interface Stage {
  name: string;
  kind: 'builtin' | 'program' | 'missing';
  fds: Fd[];
}

export interface Trace {
  tokens: Token[];
  error?: string;
  commands?: Command[];
  stages?: Stage[];
  screen?: string;
  changed?: [file: string, content: string][];
}

const toLines = (text: string) => text.split('\n').slice(0, -1);
const toText = (lines: string[]) => lines.map((line) => `${line}\n`).join('');

function readFiles(program: string, names: string[], files: Files): Output {
  const result = { out: '', err: '' };
  for (const name of names) {
    const content = files[name];
    if (content === undefined) result.err += `${program}: ${name}: No such file or directory\n`;
    else result.out += content;
  }
  return result;
}

function list(names: string[], files: Files): Output {
  if (names.length === 0) return { out: toText(Object.keys(files).toSorted()), err: '' };
  const result = { out: '', err: '' };
  for (const name of names) {
    if (name in files) result.out += `${name}\n`;
    else result.err += `ls: cannot access '${name}': No such file or directory\n`;
  }
  return result;
}

function describe(name: string | undefined): string {
  if (name === undefined) return '';
  if (BUILTINS.includes(name)) return `${name} is a shell builtin\n`;
  return PROGRAMS.includes(name) ? `${name} is /usr/bin/${name}\n` : `${name}: not found\n`;
}

function runCommand(words: string[], input: string, files: Files): Output {
  const [name = '', ...args] = words;
  const names = args.filter((arg) => !arg.startsWith('-'));
  const source = (from: string[]) =>
    from.length ? readFiles(name, from, files) : { out: input, err: '' };
  const filter = (from: string[], change: (lines: string[]) => string[]) => {
    const { out, err } = source(from);
    return { out: toText(change(toLines(out))), err };
  };
  switch (name) {
    case 'echo':
      return { out: `${args.join(' ')}\n`, err: '' };
    case 'pwd':
      return { out: '/home/weaver\n', err: '' };
    case 'type':
      return { out: describe(args[0]), err: '' };
    case 'ls':
      return list(names, files);
    case 'cat':
      return source(names);
    case 'sort':
      return filter(names, (lines) => lines.toSorted());
    case 'grep': {
      const [pattern, ...from] = names;
      if (pattern === undefined) return { out: '', err: 'grep: no pattern given\n' };
      return filter(from, (lines) => lines.filter((line) => line.includes(pattern)));
    }
    case 'head': {
      const flag = args.indexOf('-n');
      const count = flag < 0 ? 10 : Number(args[flag + 1]) || 0;
      const from = args.filter((arg, i) => !arg.startsWith('-') && (flag < 0 || i !== flag + 1));
      return filter(from, (lines) => lines.slice(0, count));
    }
    case 'wc':
      return args.includes('-l')
        ? filter(names, (lines) => [String(lines.length)])
        : { out: '', err: 'this page only knows wc -l\n' };
    default:
      return { out: '', err: '' };
  }
}

function kindOf(name: string): Stage['kind'] {
  if (BUILTINS.includes(name)) return 'builtin';
  return PROGRAMS.includes(name) ? 'program' : 'missing';
}

export function followLine(line: string): Trace {
  const { tokens, error } = readTokens(line);
  if (error) return { tokens, error };
  const grouped = groupCommands(tokens);
  if ('error' in grouped) return { tokens, error: grouped.error };
  const { commands } = grouped;
  if (commands.length === 0) return { tokens };

  const files: Files = { ...DISK };
  const stages: Stage[] = [];
  let screen = '';
  let input = '';
  for (const [i, command] of commands.entries()) {
    const name = command.words[0] ?? '';
    const kind = kindOf(name);
    const last = i === commands.length - 1;
    const fds = [
      fd(0, i > 0 ? `pipe ${i}, read end` : 'terminal'),
      fd(1, last ? 'terminal' : `pipe ${i + 1}, write end`),
      fd(2, 'terminal'),
    ];
    for (const { fd: n, file, append } of command.redirects) {
      fds[n] = fd(n, file, true);
      if (!append || !(file in files)) files[file] = '';
    }
    stages.push({ name, kind, fds });

    const { out, err } =
      kind === 'missing'
        ? { out: '', err: `${name}: command not found\n` }
        : runCommand(command.words, input, files);
    const target = (n: number) => command.redirects.findLast((item) => item.fd === n)?.file;
    const errFile = target(2);
    const outFile = target(1);
    if (errFile === undefined) screen += err;
    else files[errFile] += err;
    if (outFile !== undefined) files[outFile] += out;
    else if (last) screen += out;
    input = outFile === undefined ? out : '';
  }
  const changed = Object.entries(files).filter(([file, content]) => DISK[file] !== content);
  return { tokens, commands, stages, screen, changed };
}
