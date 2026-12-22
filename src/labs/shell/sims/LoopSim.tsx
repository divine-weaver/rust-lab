import { useState } from 'react';

import { Cells, Terminal } from '../../../components/Machine';
import { Lab, Label } from '../../../components/Sim';
import { Status } from '../../../components/Text';
import { endInput, enterLine, type LoopOptions, startLoop } from '../logic/loop';

const OPTIONS: [key: keyof LoopOptions, label: string][] = [
  ['flush', 'flush after the prompt'],
  ['fresh', 'start each round with an empty line'],
  ['stopAtEnd', 'stop when 0 bytes were read'],
];
const ALL_ON: LoopOptions = { flush: true, fresh: true, stopAtEnd: true };
const markNewline = (_: number, char: string) => (char === '\n' ? 'hot' : undefined);

export function LoopSim() {
  const [options, setOptions] = useState(ALL_ON);
  const [state, setState] = useState(() => startLoop(ALL_ON));
  const [input, setInput] = useState('');
  const restart = (next: LoopOptions) => {
    setState(startLoop(next));
    setInput('');
  };
  const toggle = (key: keyof LoopOptions) => {
    const next = { ...options, [key]: !options[key] };
    setOptions(next);
    if (key === 'flush') restart(next);
  };
  return (
    <Lab>
      <Label>What you see on the screen</Label>
      <Terminal text={state.screen} cursor={!state.done} />
      <form
        className="row line"
        onSubmit={(event) => {
          event.preventDefault();
          setState(enterLine(state, input, options));
          setInput('');
        }}
      >
        <input
          type="text"
          aria-label="Type a line"
          placeholder="type a line, then press Enter"
          value={input}
          disabled={state.done}
          onChange={(event) => setInput(event.target.value)}
        />
        <button className="go" disabled={state.done}>
          Enter
        </button>
        <button
          type="button"
          disabled={state.done || input !== ''}
          onClick={() => setState(endInput(state, options))}
        >
          Ctrl-D
        </button>
      </form>
      <div className="row">
        {OPTIONS.map(([key, label]) => (
          <label key={key} className="check">
            <input type="checkbox" checked={options[key]} onChange={() => toggle(key)} />
            {label}
          </label>
        ))}
      </div>
      <Label>Waiting in your program's output buffer, not on screen yet</Label>
      <Cells text={state.buffer} look={markNewline} />
      <Label>
        Your <code>line</code> after the last read
      </Label>
      <Cells text={state.line} look={markNewline} />
      <Status message={state} />
      <button type="button" onClick={() => restart(options)}>
        Start over
      </button>
    </Lab>
  );
}
