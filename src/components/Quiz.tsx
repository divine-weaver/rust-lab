import { useState } from 'react';

import { Rich, Section } from './Text';

interface Option {
  text: string;
  correct?: boolean;
  why: string;
}

export function Quiz({ question, options }: { question: string; options: Option[] }) {
  const [picked, setPicked] = useState<Option | null>(null);
  return (
    <Section title="Check it stuck">
      <div className="lab quiz">
        <h3>
          <Rich text={question} />
        </h3>
        {options.map((option) => (
          <button
            key={option.text}
            type="button"
            className={picked === option ? (option.correct ? 'yes' : 'no') : undefined}
            onClick={() => setPicked(option)}
          >
            <Rich text={option.text} />
          </button>
        ))}
        <p className="status" role="status">
          {picked ? (
            <>
              <b>{picked.correct ? 'Yes.' : 'Not quite.'}</b> <Rich text={picked.why} />
            </>
          ) : (
            'Pick one. Say why out loud before you click.'
          )}
        </p>
      </div>
    </Section>
  );
}
