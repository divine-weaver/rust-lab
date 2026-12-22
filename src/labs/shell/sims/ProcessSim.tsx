import { Card, RowTable, Terminal } from '../../../components/Machine';
import { Choice, Lab, Label, Stepper } from '../../../components/Sim';
import { useRun } from '../../../lib/run';
import { RUNS } from '../logic/processes';

const rows = (running: string, doing: string) => [
  { name: 'running', value: running },
  { name: 'doing', value: doing },
];

export function ProcessSim() {
  const run = useRun(0);
  return (
    <Lab>
      <Choice items={RUNS.map((run) => run.label)} selected={run.value} onPick={run.start} />
      <Stepper key={run.id} frames={RUNS[run.value]?.frames ?? []}>
        {({ active, doing, child, screen, cursor }) => (
          <>
            <div className="cols named">
              <Card title="Your shell" look={active === 'shell' && 'on'}>
                pid 1200
                <RowTable rows={rows('mysh', doing)} />
              </Card>
              {child ? (
                <Card title="Child" look={child.look ?? (active === 'child' && 'on')}>
                  pid 1201
                  <RowTable rows={rows(child.running, child.doing)} />
                </Card>
              ) : (
                <Card title="No child" look="off">
                  only one process
                </Card>
              )}
            </div>
            <Label>Screen</Label>
            <Terminal text={screen} cursor={cursor} />
          </>
        )}
      </Stepper>
    </Lab>
  );
}
