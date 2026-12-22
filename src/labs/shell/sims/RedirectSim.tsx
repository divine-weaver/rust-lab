import { Card, FdCard, Terminal } from '../../../components/Machine';
import { Choice, Lab, Label, Stepper } from '../../../components/Sim';
import { useRun } from '../../../lib/run';
import { REDIRECTS } from '../logic/redirect';

export function RedirectSim() {
  const run = useRun(0);
  const current = REDIRECTS[run.value];
  if (!current) return null;
  return (
    <Lab>
      <Choice
        mono
        items={REDIRECTS.map((item) => item.line)}
        selected={run.value}
        onPick={run.start}
      />
      <Stepper key={run.id} frames={current.frames}>
        {({ shell, child, screen, content }) => (
          <>
            <div className="cols">
              <FdCard title="Your shell" name="mysh" fds={shell} look={!child && 'on'} />
              {child ? (
                <FdCard title="Child" {...child} look="on" />
              ) : (
                <Card title="No child" look="off">
                  {null}
                </Card>
              )}
            </div>
            <div className="cols">
              <div>
                <Label>Screen</Label>
                <Terminal text={screen} />
              </div>
              <div>
                <Label>{current.file}</Label>
                <Terminal text={content || '(empty)'} />
              </div>
            </div>
          </>
        )}
      </Stepper>
    </Lab>
  );
}
