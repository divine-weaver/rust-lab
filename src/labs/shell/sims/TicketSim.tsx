import { useState } from 'react';

import { Card, Chips, Terminal } from '../../../components/Machine';
import { Choice, Lab, Label } from '../../../components/Sim';
import { Rich, Status } from '../../../components/Text';
import { readTicket } from '../logic/ticket';

const LINES = ['echo hello world', 'type echo', 'type nope', 'ls -l /tmp', 'exit', '   '];

export function TicketSim() {
  const [picked, setPicked] = useState(0);
  const ticket = readTicket(LINES[picked] ?? '');
  return (
    <Lab>
      <Choice
        mono
        items={LINES.map((line) => (line.trim() ? line : '(only spaces)'))}
        selected={picked}
        onPick={setPicked}
      />
      <div className="cols">
        <Card title="Words">
          <Chips items={ticket.words.map((text) => ({ text }))} empty="none" />
        </Card>
        <Card title={ticket.variant} look="on">
          <Rich text={ticket.carries} />
        </Card>
      </div>
      <Label>The shell prints</Label>
      <Terminal text={ticket.output} />
      <Status message={ticket} />
    </Lab>
  );
}
