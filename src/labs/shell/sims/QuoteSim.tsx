import { useState } from 'react';

import { Card, Cells, Chips } from '../../../components/Machine';
import { Choice, Lab, Label, LineInput, Stepper } from '../../../components/Sim';
import { useRun } from '../../../lib/run';
import { type Mode, type ReadFrame, readTokens, type Token } from '../logic/tokens';

const EXAMPLES = [
  "echo 'a   b' c",
  `echo 'a'b"c"`,
  'echo "" x',
  'echo a\\ b',
  'echo "say \\"hi\\""',
  "echo 'a\\b'",
  "echo 'oops",
];
const MODES: Record<Mode, string> = {
  normal: 'outside quotes',
  single: 'inside single quotes',
  double: 'inside double quotes',
};
const dots = (text: string) => text.replaceAll(' ', '·');
const tokenText = (token: Token) =>
  token.kind === 'word' ? dots(token.text) || '(empty)' : `${token.text} operator`;

function CurrentWord({ open, word }: ReadFrame) {
  if (!open) return <span className="mute">none open</span>;
  return word ? <code>{dots(word)}</code> : 'open, still empty';
}

export function QuoteSim() {
  const [input, setInput] = useState(EXAMPLES[0] ?? '');
  const run = useRun(input);
  return (
    <Lab>
      <LineInput
        label="Line"
        value={input}
        action="Load"
        onChange={setInput}
        onSubmit={() => run.start(input)}
      />
      <Choice
        mono
        items={EXAMPLES}
        onPick={(i) => {
          setInput(EXAMPLES[i] ?? '');
          run.start(EXAMPLES[i] ?? '');
        }}
      />
      <Stepper key={run.id} frames={readTokens(run.value).frames}>
        {(frame) => (
          <>
            <Label>The line. The filled box is the character being read.</Label>
            <Cells
              text={run.value}
              look={(i) => (i === frame.at ? 'hot' : i < frame.at ? 'old' : undefined)}
            />
            <div className="cols">
              <Card title="Mode" look="on">
                {MODES[frame.mode]}
              </Card>
              <Card title="Current word">
                <CurrentWord {...frame} />
              </Card>
            </div>
            <Label>Finished words</Label>
            <Chips
              items={frame.tokens.map((token) => ({ text: tokenText(token), look: 'on' }))}
              empty="none yet"
            />
          </>
        )}
      </Stepper>
    </Lab>
  );
}
