import { code } from '../../../lib/markup';

const BUILTINS = ['exit', 'echo', 'type'];

export interface WordView {
  text: string;
  start: number;
}

export interface Ticket {
  words: string[];
  variant: string;
  carries: string;
  output: string;
  say: string;
}

export const findWords = (line: string): WordView[] =>
  [...line.matchAll(/\S+/g)].map((match) => ({ text: match[0], start: match.index }));

export function readTicket(line: string): Ticket {
  const words = findWords(line).map((word) => word.text);
  const [first, ...rest] = words;
  const list = JSON.stringify(rest);
  if (first === undefined) {
    return {
      words,
      variant: 'None',
      carries: 'no ticket',
      output: '',
      say: 'No first word, so there is nothing to do. The loop goes around.',
    };
  }
  if (first === 'exit') {
    return {
      words,
      variant: 'Exit',
      carries: 'carries nothing',
      output: '',
      say: 'The loop gets told to stop.',
    };
  }
  if (first === 'echo') {
    return {
      words,
      variant: 'Echo',
      carries: `carries ${code(list)}`,
      output: rest.join(' '),
      say: 'The words are glued back with exactly one space.',
    };
  }
  if (first === 'type') {
    const name = rest[0] ?? '';
    return {
      words,
      variant: 'Type',
      carries: `carries ${code(JSON.stringify(name))}`,
      output: BUILTINS.includes(name) ? `${name} is a shell builtin` : `${name}: not found`,
      say: 'The shell checks its own short list of builtins. Real programs come in lesson 3.',
    };
  }
  return {
    words,
    variant: 'Program',
    carries: `carries ${code(JSON.stringify(first))} and ${code(list)}`,
    output: `${first}: command not found`,
    say: 'Not a builtin. For now you give up, but the ticket already holds all you need to run it later.',
  };
}
