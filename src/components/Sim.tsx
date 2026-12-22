import { type ReactNode, useState } from 'react';

import type { Message } from '../lib/types';
import { Status } from './Text';

export const Lab = ({ children }: { children: ReactNode }) => <div className="lab">{children}</div>;

export const Label = ({ children }: { children: ReactNode }) => (
  <div className="lbl">{children}</div>
);

interface StepperProps<Frame extends Message> {
  frames: Frame[];
  children: (frame: Frame) => ReactNode;
}

export function Stepper<Frame extends Message>({ frames, children }: StepperProps<Frame>) {
  const [index, setIndex] = useState(0);
  const frame = frames[index];
  if (!frame) return null;
  return (
    <>
      {children(frame)}
      <Status message={frame} />
      <div className="row">
        <button
          type="button"
          className="go"
          disabled={index === frames.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          Next
        </button>
        <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Back
        </button>
        <button type="button" onClick={() => setIndex(0)}>
          Start over
        </button>
        <span className="mute small">
          {index + 1} / {frames.length}
        </span>
      </div>
    </>
  );
}

interface ChoiceProps {
  items: string[];
  selected?: number;
  mono?: boolean;
  onPick: (index: number) => void;
}

export const Choice = ({ items, selected, mono = false, onPick }: ChoiceProps) => (
  <div className="row">
    {items.map((item, i) => (
      <button
        key={item}
        type="button"
        aria-pressed={selected === undefined ? undefined : i === selected}
        onClick={() => onPick(i)}
      >
        {mono ? <code>{item}</code> : item}
      </button>
    ))}
  </div>
);

interface LineInputProps {
  label: string;
  value: string;
  action: string;
  before?: ReactNode;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export const LineInput = ({ label, value, action, before, onChange, onSubmit }: LineInputProps) => (
  <form
    className="row line"
    onSubmit={(event) => {
      event.preventDefault();
      onSubmit();
    }}
  >
    {before}
    <input
      type="text"
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
    <button className="go">{action}</button>
  </form>
);
