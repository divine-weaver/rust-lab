import { type ReactNode, useMemo, useState } from 'react';

import { Card, Chips, FdCard, Terminal } from '../../../components/Machine';
import { Choice, Lab, Label, LineInput } from '../../../components/Sim';
import { Code } from '../../../components/Text';
import { followLine, type Stage } from '../logic/machine';
import type { Command } from '../logic/tokens';

const EXAMPLES = [
  'cat names.txt | sort | head -n 2',
  'grep open notes.txt > open.txt',
  'ls /nope 2> err.txt',
  `echo "a > b" 'c | d'`,
  'sort names.txt > names.txt',
  'ls |',
  "echo 'oops",
  'nope | wc -l',
];
const FOUND: Record<Stage['kind'], (name: string) => string> = {
  builtin: () => 'builtin, no child',
  program: (name) => `/usr/bin/${name}`,
  missing: () => 'not found',
};
const RUNS_AS: Record<Stage['kind'], string> = {
  builtin: 'runs inside the shell',
  program: 'child process',
  missing: 'never starts',
};
const orEmpty = (text: string) => text || '(empty)';

const Part = ({
  title,
  lesson,
  children,
}: {
  title: string;
  lesson: string;
  children: ReactNode;
}) => (
  <>
    <h3>
      {title} <span className="mute small">lesson {lesson}</span>
    </h3>
    {children}
  </>
);

const TicketCard = ({ words: [name = '', ...args], redirects }: Command) => (
  <Card title={orEmpty(name)}>
    arguments:{' '}
    {args.length === 0
      ? 'none'
      : args.map((arg, i) => (
          <span key={i}>
            {i > 0 && ', '}
            <code>{orEmpty(arg)}</code>
          </span>
        ))}
    {redirects.map(({ fd, append, file }, i) => (
      <div key={i}>
        {fd} {append ? 'adds to' : 'goes to'} <code>{file}</code>
      </div>
    ))}
  </Card>
);

function TraceView({ line }: { line: string }) {
  const { tokens, error, commands, stages, screen, changed } = useMemo(
    () => followLine(line),
    [line],
  );
  return (
    <div className="trace">
      <Part title="Read" lesson="1">
        <Code>{line || '(empty line)'}</Code>
      </Part>
      <Part title="Cut into tokens" lesson="6">
        <Chips
          items={tokens.map(({ kind, text }) => ({
            text: orEmpty(text),
            look: kind === 'word' ? undefined : 'on',
          }))}
          empty="none"
        />
      </Part>
      {error && (
        <p className="bad last">{error} The shell prints this and shows the next prompt.</p>
      )}
      {!error && !commands && <p className="last">Nothing to do. Next prompt.</p>}
      {commands && stages && changed && (
        <>
          <Part title="Group into tickets" lesson="2">
            <div className="cols">
              {commands.map((command, i) => (
                <TicketCard key={i} {...command} />
              ))}
            </div>
          </Part>
          <Part title="Find each one" lesson="3">
            <Chips
              items={stages.map(({ name, kind }) => ({
                text: `${orEmpty(name)}: ${FOUND[kind](name)}`,
                look: kind === 'missing' ? 'bad' : 'on',
              }))}
              empty=""
            />
          </Part>
          <Part title="Connect the descriptors" lesson={stages.length > 1 ? '7 and 8' : '7'}>
            <div className="cols">
              {stages.map(({ name, kind, fds }, i) => (
                <FdCard key={i} title={orEmpty(name)} name={RUNS_AS[kind]} fds={fds} />
              ))}
            </div>
          </Part>
          <Part title="Start them all, then wait" lesson="4">
            <Terminal text={screen || '(nothing on screen)'} />
            {changed.map(([file, content]) => (
              <div key={file}>
                <Label>{file}</Label>
                <Terminal text={orEmpty(content)} />
              </div>
            ))}
          </Part>
          <Part title="Write it down" lesson="9">
            <span className="mute">Added to the history. Next prompt.</span>
          </Part>
        </>
      )}
    </div>
  );
}

export function TraceSim() {
  const [input, setInput] = useState(EXAMPLES[0] ?? '');
  const [line, setLine] = useState(input);
  return (
    <Lab>
      <LineInput
        label="Line"
        value={input}
        action="Follow it"
        onChange={setInput}
        onSubmit={() => setLine(input)}
      />
      <Choice
        mono
        items={EXAMPLES}
        onPick={(i) => {
          setInput(EXAMPLES[i] ?? '');
          setLine(EXAMPLES[i] ?? '');
        }}
      />
      <TraceView line={line} />
    </Lab>
  );
}
