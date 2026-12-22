import type { Message } from '../../../lib/types';

export interface LoopOptions {
  flush: boolean;
  fresh: boolean;
  stopAtEnd: boolean;
}

export interface LoopState extends Message {
  screen: string;
  buffer: string;
  line: string;
  done: boolean;
}

const PROMPT = '$ ';

function prompt(state: LoopState, options: LoopOptions): LoopState {
  const buffer = state.buffer + PROMPT;
  return options.flush
    ? { ...state, screen: state.screen + buffer, buffer: '' }
    : { ...state, buffer };
}

export function startLoop(options: LoopOptions): LoopState {
  const empty = { screen: '', buffer: '', line: '', done: false };
  return prompt(
    options.flush
      ? {
          ...empty,
          say: 'The prompt was flushed, so you can see it. Your program now sleeps inside `read`.',
        }
      : {
          ...empty,
          say: 'Your program printed the prompt, but it is stuck in the buffer. The screen is empty.',
        },
    options,
  );
}

function explainLine(command: string, stale: boolean, options: LoopOptions): Message {
  if (stale) {
    return {
      bad: true,
      say: '`read_line` added your text after the old line, so the shell sees both.',
    };
  }
  if (!options.flush) {
    return {
      bad: true,
      say: 'The prompt you just answered only appeared now, pushed out by the newline after it. The next one is stuck again.',
    };
  }
  return {
    say: command
      ? "One round done. The newline was read too, that's the filled box. `trim` cuts it off."
      : 'Only a newline came in, so the trimmed line is empty and there is nothing to answer.',
  };
}

export function enterLine(state: LoopState, text: string, options: LoopOptions): LoopState {
  if (state.done) return state;
  const stale = !options.fresh && state.line !== '';
  const line = `${options.fresh ? '' : state.line}${text}\n`;
  const command = line.trim();
  const echoed = `${state.screen}${text}\n`;
  if (command === 'exit') {
    return {
      screen: echoed + state.buffer,
      buffer: '',
      line,
      done: true,
      say: 'The trimmed line is `exit`, so the loop ends.',
    };
  }
  const waiting = state.buffer + (command ? `${command}: command not found\n` : '');
  const flushed = waiting.lastIndexOf('\n') + 1;
  return prompt(
    {
      screen: echoed + waiting.slice(0, flushed),
      buffer: waiting.slice(flushed),
      line,
      done: false,
      ...explainLine(command, stale, options),
    },
    options,
  );
}

export function endInput(state: LoopState, options: LoopOptions): LoopState {
  if (state.done) return state;
  if (options.stopAtEnd) {
    return {
      ...state,
      screen: `${state.screen}${state.buffer}\n`,
      buffer: '',
      done: true,
      bad: false,
      say: '`read` gave back 0 bytes. No more input will ever come, so the loop ends.',
    };
  }
  return {
    ...state,
    screen: `${state.screen}${state.buffer}${PROMPT.repeat(12)}...`,
    buffer: '',
    done: true,
    bad: true,
    say: '0 bytes, and you went around anyway. The next read gives 0 too, and so on forever. Your CPU fan is now the loudest thing in the room.',
  };
}
