import { useReducer } from 'react';

import { Card, Chips, RowTable } from '../../../components/Machine';
import { Lab, Label } from '../../../components/Sim';
import { Status } from '../../../components/Text';
import { historyReducer, startHistory } from '../logic/history';

const FILE_ACTIONS = [
  ['append', 'history -a'],
  ['write', 'history -w'],
  ['read', 'history -r'],
] as const;

const Entries = ({ items, current }: { items: string[]; current?: number }) => (
  <RowTable
    rows={
      items.length
        ? items.map((value, i) => ({ name: i + 1, value, hot: i === current }))
        : [{ name: '', value: 'empty' }]
    }
  />
);

export function HistorySim() {
  const [state, dispatch] = useReducer(historyReducer, startHistory);
  const { entries, file, cursor, saved, draft, input } = state;
  const own = cursor === entries.length;
  return (
    <Lab>
      <form
        className="row line"
        onSubmit={(event) => {
          event.preventDefault();
          dispatch({ type: 'enter' });
        }}
      >
        <button type="button" disabled={cursor === 0} onClick={() => dispatch({ type: 'up' })}>
          Up
        </button>
        <button type="button" disabled={own} onClick={() => dispatch({ type: 'down' })}>
          Down
        </button>
        <input
          type="text"
          aria-label="Command"
          value={input}
          onChange={(event) => dispatch({ type: 'type', text: event.target.value })}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
            event.preventDefault();
            dispatch({ type: event.key === 'ArrowUp' ? 'up' : 'down' });
          }}
        />
        <button className="go">Enter</button>
      </form>
      <div className="cols">
        <Card title="entries, in memory">
          <Entries items={entries} current={cursor} />
        </Card>
        <Card title="the history file, on disk">
          <Entries items={file} />
        </Card>
      </div>
      <div className="row spaced">
        {FILE_ACTIONS.map(([type, label]) => (
          <button key={type} type="button" onClick={() => dispatch({ type })}>
            <code>{label}</code>
          </button>
        ))}
        <button type="button" onClick={() => dispatch({ type: 'restart' })}>
          Restart the shell
        </button>
      </div>
      <Label>What you have to remember</Label>
      <Chips
        items={[
          { text: `cursor = ${cursor}${own ? ' (your own line)' : ''}` },
          { text: `saved = ${saved}` },
          { text: `entries.len() = ${entries.length}` },
          { text: `draft = "${draft}"` },
        ]}
        empty=""
      />
      <Status message={state} />
    </Lab>
  );
}
