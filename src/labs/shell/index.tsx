import { Table } from '../../components/Tables';
import { P } from '../../components/Text';
import type { Project } from '../../lib/types';
import { theLoop } from './lessons/01-the-loop';
import { wordsToCommands } from './lessons/02-words-to-commands';
import { findingPrograms } from './lessons/03-finding-programs';
import { runningAProgram } from './lessons/04-running-a-program';
import { whereYouAre } from './lessons/05-where-you-are';
import { quotes } from './lessons/06-quotes';
import { redirection } from './lessons/07-redirection';
import { pipelines } from './lessons/08-pipelines';
import { history } from './lessons/09-history';
import { theFinishedShell } from './lessons/10-the-finished-shell';

export const shell: Project = {
  slug: 'shell',
  name: 'Shell',
  blurb: 'Your own bash: words, programs, files, pipes, history.',
  status: 'full lab ready',
  active: true,
  lessons: [
    theLoop,
    wordsToCommands,
    findingPrograms,
    runningAProgram,
    whereYouAre,
    quotes,
    redirection,
    pipelines,
    history,
    theFinishedShell,
  ],
  roadmap: {
    intro:
      'You use one all day. By the end you have written your own: it runs programs, moves around, understands quotes, writes to files, connects programs with pipes, and remembers what you typed.',
    map: [
      ['Read', 'One line, with editing and history.'],
      ['Cut', 'Characters to words and operators.'],
      ['Decide', 'A ticket: builtin or program.'],
      ['Connect', 'Files and pipes on the right numbers.'],
      ['Run and wait', 'Child processes, then the next prompt.'],
    ],
    focus:
      'Ownership without hints. The line you read is lent out, looked at, and turned into values you own. Then files and pipes make it physical: when the owner lets go, the thing closes. Lesson 8 is where that saves you from a program that hangs forever.',
    extra: [
      {
        title: 'How the lessons build on each other',
        body: (
          <>
            <Table
              head={['Part', 'Lessons', 'Your shell can now']}
              rows={[
                ['The clerk', '1, 2', 'Talk to you, and answer `echo` and `type`'],
                ['Processes', '3, 4, 5', 'Run any program, anywhere on the disk'],
                ['Language', '6', 'Understand quotes like bash does'],
                ['Plumbing', '7, 8', 'Send output to files and other programs'],
                ['Comfort and proof', '9, 10', 'Remember, survive Ctrl-C, pass its tests'],
              ]}
            />
          </>
        ),
      },
      {
        title: 'Against the CodeCrafters list',
        body: (
          <>
            <P text="Their Shell has 76 stages. These ten lessons cover 37 of them: the base, navigation, quoting, redirection, pipelines and history. The other 39 are completion, background jobs and variables. Lesson 10 lists them as practice for later." />
          </>
        ),
      },
    ],
    done: [
      ['You used it', 'Ten minutes of real work in your own shell, with a list of surprises.'],
      ["It can't be broken by input", 'Garbage gives a message, never a crash.'],
      ['Tests pass', 'For the word reader, the parser, and the real program.'],
      ['You can explain it', 'The five questions at the end of lesson 10, without looking.'],
    ],
    out: 'Completion, background jobs, variables, and scripts with `if` and `for`. Each is a project of its own.',
    first:
      'Open lesson 1 and untick the three boxes, one at a time. Those are the three bugs you are about to not write.',
  },
};
