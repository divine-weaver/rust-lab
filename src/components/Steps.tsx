import { useState } from 'react';

import { settings } from '../settings';
import { Code, P, Rich } from './Text';

interface Step {
  title: string;
  goal: string;
  nudge: string;
  hint: string;
  shape: { about: string; code: string };
  answer?: string;
}

type Tab = 'Nudge' | 'Hint' | 'Shape' | 'Answer';

function Pane({ step, tab }: { step: Step; tab: Tab }) {
  switch (tab) {
    case 'Nudge':
      return <P text={step.nudge} />;
    case 'Hint':
      return <P text={step.hint} />;
    case 'Shape':
      return (
        <>
          <P text={step.shape.about} />
          <Code>{step.shape.code}</Code>
        </>
      );
    case 'Answer':
      return <Code>{step.answer ?? ''}</Code>;
  }
}

function StepItem({ step }: { step: Step }) {
  const [open, setOpen] = useState<Tab | null>(null);
  const tabs: Tab[] = ['Nudge', 'Hint', 'Shape'];
  if (settings.answers && step.answer) tabs.push('Answer');
  return (
    <li>
      <div>
        <h3>
          <Rich text={step.title} />
        </h3>
        <P text={step.goal} />
        <div className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              aria-expanded={open === tab}
              onClick={() => setOpen(open === tab ? null : tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        {open && (
          <div className="pane">
            <Pane step={step} tab={open} />
          </div>
        )}
      </div>
    </li>
  );
}

export const Steps = ({ steps }: { steps: Step[] }) => (
  <ol className="steps">
    {steps.map((step) => (
      <StepItem key={step.title} step={step} />
    ))}
  </ol>
);
