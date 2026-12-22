import { Quiz } from '../../../components/Quiz';
import { Steps } from '../../../components/Steps';
import { Terms } from '../../../components/Tables';
import { Code, P, Section, Sentences } from '../../../components/Text';
import type { Lesson } from '../../../lib/types';
import { PipelineSim } from '../sims/PipelineSim';

const Body = () => (
  <>
    <P
      text={
        "Two people work at a sink. One washes and puts plates on a small rack, the other takes them off and dries. The rack holds only so many plates. When it's full, the washer waits. When it's empty, the dryer waits. And the dryer only goes home when the rack is empty **and** every washer has left the kitchen."
      }
    />
    <P text="The rack is a **pipe**: a small buffer in the kernel, with a writing end and a reading end. `ls | wc -l` puts `ls` on one side and `wc` on the other, both running at the same time." />
    <Section title="One right way, two ways to hang">
      <P text="Run all three. In the broken ones, stop before the end and say who is waiting for whom." />
      <PipelineSim />
    </Section>
    <Section title="Two rules">
      <P text="**A reader sees the end only when every copy of the writing end is closed.** A copy in your shell counts too, even if you never write to it. This is the number one pipeline bug, in every language." />
      <P
        text={
          "**Start everyone first, then wait.** On Linux a pipe holds 64 KiB by default. If you wait for the first program before you start the second, nobody empties the pipe, and the first program gets stuck as soon as it's full."
        }
      />
    </Section>
    <Section title="Ownership does the closing for you">
      <P
        text={
          'In Rust, a pipe end is a value. **When its owner drops it, it is closed.** So the question "who still holds the writing end?" becomes "who owns this value?", and that is a question you have been answering since lesson 2.'
        }
      />
      <P
        text={
          "There's one hiding place. When you give a pipe end to a `Command`, the `Command` value owns it. As long as that value is alive in your shell, the end stays open. Spawn, then let it go."
        }
      />
    </Section>
    <Section title="The tools you need">
      <Terms
        rows={[
          [
            'io::pipe()?',
            'Makes a pipe and hands you both ends: `(reader, writer)`. Each closes when it is dropped. Needs Rust 1.87 or newer, and you have it.',
          ],
          [
            'command.stdin(reader)',
            'The program will read from this pipe. It takes the end by value.',
          ],
          ['command.stdout(writer)', 'The program will write into this pipe.'],
          ['command.spawn()?', 'Start it and go on. You get a `Child`.'],
          [
            'child.wait()?',
            'Wait for it and get its status. Dropping a `Child` does not wait and does not stop the program.',
          ],
          [
            'option.take()',
            'Take the value out of an `Option` and leave `None`. It is `mem::take` for options.',
          ],
          ['drop(value)', 'Drop it now, not at the end of the block.'],
        ]}
      />
    </Section>
    <Section title="Start with sentences">
      <Sentences>
        {
          "Cut the tokens at every | into separate tickets.\nRemember: nothing is waiting to be read yet.\nFor each ticket:\n    if it is not the last one, make a pipe\n    its input is the pipe from the one before, if there is one\n    its output is the new pipe, or the screen if it is the last\n    a redirect in the ticket wins over the pipe\n    start it, and don't wait\n    keep the reading end for the next ticket\nNow wait for all of them, in order.\nThe last one's status is the status of the whole line."
        }
      </Sentences>
    </Section>
    <Section title="Build it">
      <Steps
        steps={[
          {
            title: 'Cut the line at the pipes',
            goal: 'One more operator in your reader, and a list of tickets instead of one.',
            nudge: 'What should `ls |` and `| wc` do?',
            hint: 'A bare `|` ends the open word, like `>` did. When you group the tokens, an empty ticket on either side is an error.',
            shape: {
              about: 'Cutting a list at every zero:',
              code: 'let mut groups = vec![Vec::new()];\nfor n in numbers {\n    if n == 0 {\n        groups.push(Vec::new());\n    } else {\n        groups.last_mut().unwrap().push(n);\n    }\n}',
            },
          },
          {
            title: 'Remember the reading end',
            goal: 'Something that lives across rounds: the pipe from the ticket before.',
            nudge: 'The first ticket has none. Every later ticket has one, and uses it up.',
            hint: 'An `Option`, starting as `None`. Take it at the start of a round, and put the new one in at the end.',
            shape: {
              about: 'Passing a baton:',
              code: 'let mut baton: Option<String> = None;\nfor runner in runners {\n    let received = baton.take();\n    baton = Some(runner.run(received));\n}',
            },
          },
          {
            title: 'Start them all',
            goal: 'Connect the ends, spawn, and collect the children in a list.',
            nudge: 'Where is the `Command` created, and when is it dropped?',
            hint: 'Create it inside the loop body. At the end of each round it is dropped, and your copy of the writing end goes with it.',
            shape: {
              about: 'A value that closes at the end of a round:',
              code: 'for name in names {\n    let mut file = File::create(name)?;\n    file.write_all(b"done")?;\n}',
            },
          },
          {
            title: 'Then wait',
            goal: 'A second loop, after the first one.',
            nudge: "Why can't this be the same loop?",
            hint: 'Rule two. Wait for each child, and keep the last status.',
            shape: {
              about: 'Two loops, not one:',
              code: 'let mut ovens = Vec::new();\nfor cake in cakes { ovens.push(start_baking(cake)); }\nfor mut oven in ovens { oven.wait_until_done(); }',
            },
          },
          {
            title: 'Builtins in a pipeline',
            goal: '`echo hello | cat` works.',
            nudge: 'In lesson 7 your builtins learned to write anywhere.',
            hint: "A pipe's writing end implements `Write`. Pass it as the place to write, then make sure it is dropped. Their output is tiny, so it fits in the pipe before the reader starts.",
            shape: {
              about: 'Using your greeting from before:',
              code: 'let mut letter = File::create("letter.txt")?;\ngreet(&mut letter, "weaver")?;\ndrop(letter);',
            },
          },
        ]}
      />
    </Section>
    <Section title="Check that it works">
      <Code>
        {
          '$ ls /usr/bin | wc -l\n$ cat /etc/passwd | grep root | wc -l\n$ echo hello | cat\nhello\n$ yes | head -n 2\ny\ny\n$ seq 100000 | tail -n 1\n100000'
        }
      </Code>
      <P text="The last one matters. It sends about 575 KiB through the pipe, so it hangs if you wait too early." />
      <h3>If it hangs</h3>
      <P text="Leave it hanging. In your normal terminal, find the pid of the stuck child and look at its table with `ls -l /proc/PID/fd`. Then do the same for your shell. Two of them showing the same `pipe:[number]` tells you who is still holding on." />
      <Terms
        rows={[
          [
            'the last program never ends',
            'Someone still holds a writing end. Suspect your own shell first: a `Command` or a writer that is still alive.',
          ],
          [
            'seq hangs, echo works',
            "You wait inside the first loop. Small output fits in the pipe, big output doesn't.",
          ],
          ['the prompt comes too early', 'You only waited for one of the children.'],
        ]}
      />
    </Section>
    <Section title="Look it up yourself">
      <P text="The example on the [std::io::pipe](https://doc.rust-lang.org/std/io/fn.pipe.html) page has two `drop` calls, each with a comment that explains it. Read them, and match each one with a rule above." />
    </Section>
    <Quiz
      question={
        'You keep every `Command` in a list "to be tidy", spawn them all, then wait. `ls | wc -l` hangs. Who holds the writing end?'
      }
      options={[
        {
          text: '`ls`. It forgot to close it.',
          why: '`ls` has ended. The kernel closed everything it had.',
        },
        {
          text: 'The `Command` for `ls`, in your list.',
          correct: true,
          why: 'You moved the writer into it, and it is still alive while you wait. `wc` sees a writer that might still write, so it waits forever. Let the `Command` go and keep only the `Child`.',
        },
        {
          text: 'Nobody. `wc` is just slow.',
          why: 'If nobody held it, `wc` would see the end at once.',
        },
      ]}
    />
  </>
);

export const pipelines: Lesson = {
  slug: '08-pipelines',
  title: 'Pipelines',
  summary: 'Connect programs, and know why they hang.',
  rust: 'pipe, drop, closing ends',
  stages: ['Dual-command pipeline', 'Pipelines with built-ins', 'Multi-command pipelines'],
  Body,
};
