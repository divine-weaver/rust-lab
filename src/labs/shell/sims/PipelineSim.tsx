import { Card, FdCard, Terminal } from '../../../components/Machine';
import { Choice, Lab, Label, Stepper } from '../../../components/Sim';
import { useRun } from '../../../lib/run';
import type { Process } from '../logic/fds';
import { PIPE_KIB, PIPELINES, writingEnds } from '../logic/pipeline';

function Program({ title, process, stuck }: { title: string; process?: Process; stuck?: boolean }) {
  if (!process?.fds.length) {
    return (
      <Card title={title} look="off">
        {process?.name ?? 'not started'}
      </Card>
    );
  }
  return <FdCard title={title} {...process} look={stuck ? 'err' : 'on'} />;
}

export function PipelineSim() {
  const run = useRun(0);
  return (
    <Lab>
      <Choice items={PIPELINES.map((item) => item.label)} selected={run.value} onPick={run.start} />
      <Stepper key={run.id} frames={PIPELINES[run.value]?.frames ?? []}>
        {(frame) => (
          <>
            <div className="cols">
              <FdCard title="Your shell" name="mysh" fds={frame.shell} look={frame.bad && 'err'} />
              <Program title="First program" process={frame.first} stuck={frame.bad} />
              <Program title="Second program" process={frame.second} stuck={frame.bad} />
            </div>
            <Label>
              The pipe in the kernel ({frame.kib} of {PIPE_KIB} KiB, open writing ends:{' '}
              {writingEnds(frame)})
            </Label>
            <div className="meter">
              <div style={{ width: `${(frame.kib / PIPE_KIB) * 100}%` }} />
            </div>
            <Label>Screen</Label>
            <Terminal text={frame.screen} />
          </>
        )}
      </Stepper>
    </Lab>
  );
}
