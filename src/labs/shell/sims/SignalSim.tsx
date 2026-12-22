import { useState } from 'react';

import { Card } from '../../../components/Machine';
import { Choice, Lab } from '../../../components/Sim';
import { Status } from '../../../components/Text';
import { SIGNALS } from '../logic/signals';

export function SignalSim() {
  const [picked, setPicked] = useState(0);
  const current = SIGNALS[picked];
  if (!current) return null;
  const { shell, child } = current;
  return (
    <Lab>
      <Choice items={SIGNALS.map((item) => item.label)} selected={picked} onPick={setPicked} />
      <div className="cols">
        <Card title="Your shell" look={shell.look}>
          {shell.text}
        </Card>
        <Card title="sleep 100" look={child.look === 'err' && 'err'}>
          {child.text}
        </Card>
      </div>
      <Status message={current} />
    </Lab>
  );
}
