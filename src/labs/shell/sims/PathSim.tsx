import { Card, Chips, RowTable } from '../../../components/Machine';
import { Choice, Lab, Label, Stepper } from '../../../components/Sim';
import { useRun } from '../../../lib/run';
import { DISK, searchPath } from '../logic/path-search';

const NAMES = ['ls', 'deploy', 'notes', 'nope'];

export function PathSim() {
  const run = useRun({ picked: 0, folders: Object.keys(DISK) });
  const { picked, folders } = run.value;
  const moveToFront = (index: number) =>
    run.start({
      picked,
      folders: [...folders.slice(index, index + 1), ...folders.filter((_, i) => i !== index)],
    });
  return (
    <Lab>
      <Choice
        mono
        items={NAMES}
        selected={picked}
        onPick={(i) => run.start({ picked: i, folders })}
      />
      <Stepper key={run.id} frames={searchPath(folders, NAMES[picked] ?? '')}>
        {(frame) => (
          <>
            <Label>
              PATH, searched from left to right. Click a folder to move it to the front.
            </Label>
            <Choice mono items={folders} selected={frame.at} onPick={moveToFront} />
            <Label>What is on the disk</Label>
            <div className="cols">
              {folders.map((folder, i) => (
                <Card key={folder} title={folder} look={i === frame.at && 'on'}>
                  <RowTable
                    wide
                    rows={(DISK[folder] ?? []).map(({ mode, name }) => ({
                      name: mode,
                      value: name,
                    }))}
                  />
                </Card>
              ))}
            </div>
            <Label>Checking</Label>
            <Chips
              items={frame.checked.map(({ path, hit }) => ({
                text: path,
                look: hit ? 'on' : 'off',
              }))}
              empty="nothing yet"
            />
          </>
        )}
      </Stepper>
    </Lab>
  );
}
