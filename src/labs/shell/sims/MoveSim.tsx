import { Card } from '../../../components/Machine';
import { Choice, Lab, Stepper } from '../../../components/Sim';
import { useRun } from '../../../lib/run';
import { MOVES } from '../logic/folders';

const Place = ({ at, doing }: { at: string; doing: string }) => (
  <>
    stands in
    <br />
    <code>{at}</code>
    <br />
    <span className="mute">{doing}</span>
  </>
);

export function MoveSim() {
  const run = useRun(0);
  return (
    <Lab>
      <Choice items={MOVES.map((move) => move.label)} selected={run.value} onPick={run.start} />
      <Stepper key={run.id} frames={MOVES[run.value]?.frames ?? []}>
        {({ active, shell, child }) => (
          <div className="cols">
            <Card title="Your shell" look={active === 'shell' && 'on'}>
              <Place {...shell} />
            </Card>
            {child ? (
              <Card title="Child" look={active === 'child' && 'on'}>
                <Place {...child} />
              </Card>
            ) : (
              <Card title="No child" look="off">
                {null}
              </Card>
            )}
          </div>
        )}
      </Stepper>
    </Lab>
  );
}
