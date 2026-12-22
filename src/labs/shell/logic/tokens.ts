import { code } from '../../../lib/markup';
import type { Message } from '../../../lib/types';

export type Mode = 'normal' | 'single' | 'double';

export type Token =
  | { kind: 'word'; text: string }
  | { kind: 'pipe'; text: string }
  | { kind: 'redirect'; text: string; fd: number; append: boolean };

export interface ReadFrame extends Message {
  at: number;
  mode: Mode;
  word: string;
  open: boolean;
  tokens: Token[];
}

interface Reading {
  frames: ReadFrame[];
  tokens: Token[];
  error?: string;
}

export interface Command {
  words: string[];
  redirects: { fd: number; append: boolean; file: string }[];
}

const PROTECTED_IN_DOUBLE = '"\\$`';
const show = (char: string) => (char === ' ' ? 'the space' : code(char));

export function readTokens(line: string): Reading {
  const frames: ReadFrame[] = [];
  const tokens: Token[] = [];
  let mode: Mode = 'normal';
  let word = '';
  let open = false;
  let quoted = false;
  let at = 0;

  const snap = (say: string, bad = false) =>
    frames.push({ at, mode, word, open, tokens: [...tokens], say, bad });
  const endWord = () => {
    if (open) tokens.push({ kind: 'word', text: word });
    word = '';
    open = false;
    quoted = false;
  };
  const fail = (error: string): Reading => {
    at = line.length;
    snap(`${error} Refuse the line with a message, and don't crash.`, true);
    return { frames, tokens, error };
  };

  at = -1;
  snap('Nothing read yet. No word is open, and you are outside quotes.');

  for (at = 0; at < line.length; at++) {
    const char = line.charAt(at);
    const next = line.charAt(at + 1);
    if (mode === 'single') {
      if (char === "'") {
        mode = 'normal';
        snap('Closing single quote. Back outside. The word is still open.');
      } else {
        word += char;
        snap(`Inside single quotes everything is plain text, so ${show(char)} goes in the word.`);
      }
    } else if (mode === 'double') {
      if (char === '"') {
        mode = 'normal';
        snap('Closing double quote. Back outside. The word is still open.');
      } else if (char === '\\' && next && PROTECTED_IN_DOUBLE.includes(next)) {
        at++;
        word += next;
        snap(
          `Inside double quotes a backslash protects ${code(next)}, so only that character is kept.`,
        );
      } else if (char === '\\') {
        word += char;
        snap('Inside double quotes this backslash protects nothing special, so it stays as text.');
      } else {
        word += char;
        snap(`Inside double quotes, ${show(char)} is text.`);
      }
    } else if (char === ' ' || char === '\t') {
      const ended = open;
      endWord();
      snap(
        ended
          ? 'A space outside quotes ends the word. It moves into the list, and you start again with an empty one.'
          : 'Another space, but no word is open. Nothing to end.',
      );
    } else if (char === "'" || char === '"') {
      mode = char === "'" ? 'single' : 'double';
      open = true;
      quoted = true;
      snap(
        `Opening ${mode} quote. It is not part of the word, but a word is now open, even if it stays empty.`,
      );
    } else if (char === '\\') {
      if (!next) return fail('The line ends right after a backslash.');
      at++;
      word += next;
      open = true;
      quoted = true;
      snap(
        `Outside quotes a backslash protects the next character, so ${show(next)} is kept as plain text.`,
      );
    } else if (char === '|') {
      endWord();
      tokens.push({ kind: 'pipe', text: '|' });
      snap('A bare `|` is an operator. It ends the word before it and becomes its own token.');
    } else if (char === '>') {
      let fd = 1;
      if (open && !quoted && (word === '1' || word === '2')) {
        fd = Number(word);
        open = false;
      }
      endWord();
      const append = next === '>';
      if (append) at++;
      const sign = append ? '>>' : '>';
      tokens.push({ kind: 'redirect', text: `${fd}${sign}`, fd, append });
      snap(`A bare ${code(sign)} is an operator. It will move file descriptor ${fd}.`);
    } else {
      word += char;
      open = true;
      snap(`Plain character. ${code(char)} goes in the current word.`);
    }
  }

  if (mode !== 'normal') return fail(`The line ends inside ${mode} quotes.`);
  endWord();
  snap('End of the line. If a word was open, it goes in the list too.');
  return { frames, tokens };
}

export function groupCommands(tokens: Token[]): { commands: Command[] } | { error: string } {
  if (tokens.length === 0) return { commands: [] };
  let current: Command = { words: [], redirects: [] };
  const commands = [current];
  const rest = tokens.values();
  for (const token of rest) {
    if (token.kind === 'word') {
      current.words.push(token.text);
    } else if (token.kind === 'pipe') {
      if (current.words.length === 0) return { error: 'There is no command before a |.' };
      current = { words: [], redirects: [] };
      commands.push(current);
    } else {
      const file = rest.next().value;
      if (file?.kind !== 'word') return { error: `There is no file name after ${token.text}.` };
      current.redirects.push({ fd: token.fd, append: token.append, file: file.text });
    }
  }
  if (current.words.length > 0) return { commands };
  return {
    error:
      commands.length > 1
        ? 'There is no command after the last |.'
        : 'There is a redirect but no command.',
  };
}
