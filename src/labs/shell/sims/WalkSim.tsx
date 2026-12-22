import { useState } from 'react';

import { Chips } from '../../../components/Machine';
import { Choice, Lab, Label, LineInput, Stepper } from '../../../components/Sim';
import { P } from '../../../components/Text';
import { useRun } from '../../../lib/run';
import { FOLDERS, HOME, START, walkPath } from '../logic/folders';

const EXAMPLES = ['../rust/./mysh', '/tmp', '~/rust', '../../../..', 'nope/deeper'];
const FIRST = '../rust/./mysh';

export function WalkSim() {
  const [input, setInput] = useState(FIRST);
  const run = useRun(FIRST);
  return (
    <Lab>
      <Label>
        You are in <code>{START}</code>, and HOME is <code>{HOME}</code>
      </Label>
      <LineInput
        label="Path"
        value={input}
        action="Load"
        before={<span className="chip">cd</span>}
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
      <Stepper key={run.id} frames={walkPath(START, run.value)}>
        {(frame) => (
          <>
            <Label>Position</Label>
            <Chips items={[{ text: frame.position, look: frame.bad ? 'bad' : 'on' }]} empty="" />
          </>
        )}
      </Stepper>
      <Label>Folders on this disk</Label>
      <P note text={FOLDERS.map((folder) => `\`${folder}\``).join('   ')} />
    </Lab>
  );
}
