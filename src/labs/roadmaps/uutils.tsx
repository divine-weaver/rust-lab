import { Facts } from '../../components/Tables';
import { P } from '../../components/Text';
import type { Project } from '../../lib/types';

export const uutils: Project = {
  slug: 'uutils',
  name: 'uutils PR',
  blurb: 'One small fix in the Rust rewrite of the GNU command-line tools.',
  status: 'roadmap',
  roadmap: {
    intro:
      'uutils rewrites the GNU command-line tools in Rust: `ls`, `cat`, `tail` and about a hundred others. The rule for being right is simple: behave like GNU. You find one small difference, prove it with a test, and fix it.',
    map: [
      ['Pick', 'One small open issue.'],
      ['Reproduce', "Theirs and GNU's, side by side."],
      ['Read', 'Find the few lines that matter.'],
      ['Test, then fix', 'A test that fails first.'],
      ['Pull request', 'Small, clear, yours.'],
    ],
    focus:
      "Reading code you didn't write. A tool like `basename` is small enough to read completely in one evening.",
    planned: [
      {
        title: 'Find your way around',
        summary:
          'How the project is laid out. Read one small tool from top to bottom. Simulator: follow a call from `main` to the tool.',
        rust: 'clap, modules',
      },
      {
        title: 'Catch a difference',
        summary:
          'Compare the two programs on odd input: output, error text, exit status. Simulator: spot the difference.',
        rust: 'OsString, exit codes',
      },
      {
        title: 'A failing test, then the fix',
        summary: 'Write the test first and watch it fail. Change as little as possible.',
        rust: 'test helpers, Result',
      },
      {
        title: 'The pull request',
        summary: 'Commit style, description, review. You write and send it.',
        rust: 'clippy, rustfmt',
      },
    ],
    extra: [
      {
        title: 'Two rules of the project',
        body: (
          <>
            <Facts
              rows={[
                [
                  "Never look at GNU's source",
                  "uutils has a different licence, so they refuse anything based on GNU code. Reading the manual, running GNU's program and comparing is fine. So are the BSD versions.",
                ],
                [
                  'Their AI policy',
                  'AI help is allowed, but you must understand and be able to defend every line, and nothing may come from GPL code. In this lab, you write the fix. An AI can explain and ask questions. [Read the full text](https://github.com/uutils/coreutils/blob/main/CONTRIBUTING.md) before you start.',
                ],
              ]}
            />
          </>
        ),
      },
      {
        title: 'Keep the build small',
        body: (
          <>
            <P text="The whole project is big. A full build can eat all your memory. You can build one tool alone, for example `cargo build -p uu_basename`. The lab never asks for more than that." />
          </>
        ),
      },
    ],
    done: [
      ['A test that failed before', 'It passes with your change and fails without it.'],
      ['The pull request is open', 'Small enough to review in five minutes.'],
      ['You can defend it', 'You can explain every line to a reviewer.'],
    ],
    out: 'New features, speed work, and rewriting a whole tool.',
    open: [
      [
        'Which issue',
        'Pick it when you get here. There are usually open ones with the label `good first issue`, but they get taken quickly.',
      ],
      ['Which tool to read', "I suggest `basename`. Say if you'd rather read one you use a lot."],
    ],
    first:
      'Browse the [open first issues](https://github.com/uutils/coreutils/issues?q=is%3Aissue%20state%3Aopen%20label%3A%22good%20first%20issue%22) and pick three that you understand without reading any code.',
  },
};
