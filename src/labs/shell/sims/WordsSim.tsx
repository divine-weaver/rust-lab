import { useState } from 'react';

import { Card, Cells, RowTable } from '../../../components/Machine';
import { Lab, Label, LineInput } from '../../../components/Sim';
import { Status } from '../../../components/Text';
import { findWords } from '../logic/ticket';

export function WordsSim() {
  const [line, setLine] = useState('echo hello   world');
  const [ended, setEnded] = useState(false);
  const words = findWords(line);
  const inWord = (i: number) =>
    words.some(({ text, start }) => i >= start && i < start + text.length);
  const describe = (text: string) => `${text.length} byte${text.length > 1 ? 's' : ''}: ${text}`;
  return (
    <Lab>
      <LineInput
        label="Line"
        value={line}
        action={ended ? 'New round' : 'End the round'}
        onChange={(value) => {
          setLine(value);
          setEnded(false);
        }}
        onSubmit={() => setEnded(!ended)}
      />
      <Label>line, owned by this round of the loop</Label>
      <Cells text={line} look={(i) => (ended ? 'old' : inWord(i) ? 'w' : undefined)} />
      <div className="cols">
        <Card title="Views, &str" look={ended && 'err'}>
          <RowTable
            rows={words.map(({ text, start }) => ({
              name: start,
              value: ended ? 'points at freed memory' : describe(text),
            }))}
          />
        </Card>
        <Card title="Copies, String">
          <RowTable rows={words.map(({ text }, i) => ({ name: i, value: text }))} />
        </Card>
      </div>
      <Status
        message={{
          say: ended
            ? 'The round ended, so `line` was dropped. The copies are fine. The views would point at nothing, so the compiler never lets you get here: "borrowed value does not live long enough".'
            : 'The left numbers are where each view starts in the line. The extra spaces belong to no word.',
        }}
      />
    </Lab>
  );
}
