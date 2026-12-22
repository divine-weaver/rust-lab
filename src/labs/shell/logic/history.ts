import type { Message } from '../../../lib/types';

export interface HistoryState extends Message {
  entries: string[];
  file: string[];
  cursor: number;
  saved: number;
  draft: string;
  input: string;
}

export type HistoryAction =
  | { type: 'type'; text: string }
  | { type: 'up' | 'down' | 'enter' | 'append' | 'write' | 'read' | 'restart' };

const LOADED = ['ls -l', 'cd /tmp'];

export const startHistory: HistoryState = {
  entries: LOADED,
  file: LOADED,
  cursor: LOADED.length,
  saved: LOADED.length,
  draft: '',
  input: '',
  say: 'Two entries were loaded from the file at the start.',
};

function up(state: HistoryState): HistoryState {
  if (state.cursor === 0) return state;
  const leaving = state.cursor === state.entries.length;
  const cursor = state.cursor - 1;
  return {
    ...state,
    cursor,
    draft: leaving ? state.input : state.draft,
    input: state.entries[cursor] ?? '',
    bad: false,
    say: leaving
      ? 'You left your own line, so it was put aside as the draft. This is the newest entry.'
      : 'One entry older.',
  };
}

function down(state: HistoryState): HistoryState {
  if (state.cursor === state.entries.length) return state;
  const cursor = state.cursor + 1;
  const own = cursor === state.entries.length;
  return {
    ...state,
    cursor,
    input: own ? state.draft : (state.entries[cursor] ?? ''),
    bad: false,
    say: own ? 'Past the newest entry. Your half-written line is back.' : 'One entry newer.',
  };
}

function settle(state: HistoryState, change: Partial<HistoryState> & Message): HistoryState {
  const next = { ...state, bad: false, ...change };
  return { ...next, cursor: next.entries.length };
}

function enter(state: HistoryState): HistoryState {
  const text = state.input.trim();
  return settle(state, {
    entries: text ? [...state.entries, text] : state.entries,
    input: '',
    draft: '',
    say: text
      ? 'Added to the end. The old entries never change, even if you ran one again. `cursor` goes back to your own line.'
      : 'An empty line is not written down.',
  });
}

function append(state: HistoryState): HistoryState {
  const fresh = state.entries.slice(state.saved);
  return settle(state, {
    file: [...state.file, ...fresh],
    saved: state.entries.length,
    say: fresh.length
      ? `Added ${fresh.length} new ${fresh.length > 1 ? 'entries' : 'entry'} to the end of the file. \`saved\` moved up.`
      : 'Nothing new, so nothing was written.',
  });
}

function restart(state: HistoryState): HistoryState {
  const lost = state.entries.length - state.saved;
  return settle(state, {
    entries: state.file,
    saved: state.file.length,
    draft: '',
    input: '',
    bad: lost > 0,
    say:
      lost > 0
        ? `${lost} unsaved ${lost > 1 ? 'entries are' : 'entry is'} gone. A real exit should save first.`
        : 'Loaded from the file. Nothing was lost.',
  });
}

export function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  switch (action.type) {
    case 'type':
      return { ...state, input: action.text };
    case 'up':
      return up(state);
    case 'down':
      return down(state);
    case 'enter':
      return enter(state);
    case 'append':
      return append(state);
    case 'write':
      return settle(state, {
        file: state.entries,
        saved: state.entries.length,
        say: 'The whole file was replaced with what is in memory.',
      });
    case 'read': {
      const entries = [...state.entries, ...state.file];
      return settle(state, {
        entries,
        saved: entries.length,
        say: 'The lines of the file were added to the end of memory. They are in the file already, so `saved` moves too.',
      });
    }
    case 'restart':
      return restart(state);
  }
}
