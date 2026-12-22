import { Quiz } from '../../../components/Quiz';
import { Steps } from '../../../components/Steps';
import { Facts } from '../../../components/Tables';
import { P, Section, Sentences } from '../../../components/Text';
import type { Lesson } from '../../../lib/types';
import { SignalSim } from '../sims/SignalSim';
import { TraceSim } from '../sims/TraceSim';

const Body = () => (
  <>
    <P
      text={
        "You have all the parts. Now you do what separates a toy from a tool: follow one line through the whole program, make sure it can't be broken by surprise, and write tests that prove it."
      }
    />
    <Section title="One line, all the way through">
      <P text="Type any line your shell understands. Every box is a part you built, with the lesson it came from." />
      <TraceSim />
      <P
        note
        text="This page knows `ls`, `cat`, `grep`, `wc -l`, `sort`, `head -n` and your builtins, with a tiny fake disk. It starts nothing real."
      />
    </Section>
    <Section title="Ctrl-C should stop the program, not the shell">
      <P text="Try it: run `sleep 100` in your shell and press Ctrl-C. Your shell dies too. The terminal sends the signal to **everyone in the foreground**, and that includes the parent." />
      <SignalSim />
      <P
        text={
          "The difference between the last two is a rule of exec: **a signal you ignore stays ignored in the new program, but a signal you handle goes back to normal.** Exec replaced your code, so your handler doesn't exist there any more."
        }
      />
    </Section>
    <Section title="Make it testable">
      <P text="Split the project in two. `src/lib.rs` holds everything that thinks. `src/main.rs` holds only the loop. Files in `tests/` can then use your library like any other program would." />
      <Facts
        rows={[
          [
            'The word reader',
            'Text in, list out. The table from lesson 6 becomes one test per line. No processes needed.',
          ],
          [
            'The parser',
            '`ls | | wc`, `>` with no file, `2>` against `2 >`. Test the errors as well as the good lines.',
          ],
          [
            'The cd target',
            'You split it from the moving in lesson 5, so now it is a simple function to test.',
          ],
          [
            'The whole shell',
            'Start the real program, write lines into its input, compare its output. One pipeline, one redirect, one unknown command.',
          ],
        ]}
      />
    </Section>
    <Section title="Build it">
      <Steps
        steps={[
          {
            title: 'Split the project',
            goal: 'Move everything except the loop into the library.',
            nudge: '`main.rs` becomes a customer of `lib.rs`. What does a customer get to see?',
            hint: "Only what you mark `pub`. In `main.rs`, use it by the project's name.",
            shape: {
              about: 'A library called bakery and its customer:',
              code: 'pub mod bread;\n\nuse bakery::bread::slice;',
            },
          },
          {
            title: 'Move the tests',
            goal: 'A `tests/` folder, with one file for reading lines.',
            nudge: 'Tests may panic. That is how they fail.',
            hint: 'Each test is a function with `#[test]` above it. `assert_eq!` shows both sides when they differ.',
            shape: {
              about: 'A test for the bakery:',
              code: 'use bakery::bread::slice;\n\n#[test]\nfn cuts_ten_slices() {\n    assert_eq!(slice(10).unwrap().len(), 10);\n}',
            },
          },
          {
            title: 'Test the real thing',
            goal: 'Start your shell from a test and talk to it.',
            nudge:
              'You know how to start a program and give it an input. You are on the other side now.',
            hint: 'Cargo gives tests the path of your program: `env!("CARGO_BIN_EXE_mysh")`. Pipe both ends, write the lines, drop the input so it sees the end, then collect the output.',
            shape: {
              about: 'Talking to cat:',
              code: 'let mut cat = Command::new("cat")\n    .stdin(Stdio::piped())\n    .stdout(Stdio::piped())\n    .spawn()?;\ncat.stdin.take().unwrap().write_all(b"hi\\n")?;\nlet output = cat.wait_with_output()?;',
            },
          },
          {
            title: 'Survive Ctrl-C',
            goal: '`sleep 100` stops. Your shell shows a new prompt.',
            nudge: 'Ignore the signal, or handle it and do nothing? The simulator above knows.',
            hint: 'Handle it. The `ctrlc` crate sets a handler from a closure, and yours can be empty. Set it once, before the loop.',
            shape: {
              about: 'A closure that does nothing:',
              code: 'let quiet = || {};\nset_alarm(quiet)?;',
            },
          },
          {
            title: 'Hunt for panics',
            goal: 'No line of input may crash the shell.',
            nudge: 'Search your code for `unwrap`, `expect` and `[`. Which ones trust the user?',
            hint: "Each one either can't fail, and you can say why, or it should be an error message. Then feed the shell some garbage from `/dev/urandom`.",
            shape: {
              about: 'Noise as input:',
              code: 'head -c 2000 /dev/urandom | ./target/debug/mysh',
            },
          },
        ]}
      />
    </Section>
    <Section title="Check that it works">
      <P
        text={
          "Use it for real for ten minutes, for something you'd do anyway. Write down every surprise. Then go through this list:"
        }
      />
      <Facts
        rows={[
          ['Unknown commands', 'They print a message, and the shell goes on.'],
          ['Quotes', '`echo "a > b" \'c | d\'` prints both signs.'],
          ['Big pipelines', '`seq 100000 | sort -n | tail -n 1` ends.'],
          ['Bad lines', "`ls |`, `echo >` and `echo 'oops` each give a message."],
          ['Ctrl-C and Ctrl-D', 'One stops the program, the other leaves the shell.'],
          ['History', "It survives a restart and doesn't double."],
          ['Tests', '`cargo test` passes, and you saw each test fail at least once.'],
        ]}
      />
    </Section>
    <Section title="What you left out, on purpose">
      <P text="These make good practice later, when you want to do one without a lesson. That is how you know the Rust has stuck." />
      <Facts
        rows={[
          ['Tab completion', 'rustyline has a hook for it. You already have the search over PATH.'],
          [
            'Background jobs',
            '`sleep 10 &`, a `jobs` command, and cleaning up children that ended.',
          ],
          [
            'Variables',
            '`$HOME` and your own names. Your reader already knows that single quotes must protect the `$`.',
          ],
          [
            'Input from a file',
            '`wc -l < names.txt`. One more operator, and you have done harder ones.',
          ],
        ]}
      />
    </Section>
    <Section title="Explain it back">
      <P text="No looking. If you can answer all five, you own this project." />
      <Sentences>
        {
          "1. Why is cd a builtin and ls not?\n2. What does the child have in common with the shell right after fork,\n   and what changes at exec?\n3. Who closes the writing end of a pipe in your code, and on which line?\n4. Why does your word reader return Strings and not &str?\n5. A program exits with 1. A program can't be started. How does each one\n   look in your code?"
        }
      </Sentences>
    </Section>
    <Quiz
      question={
        'Your parser takes `&str` and gives back owned tickets. Why is that a good border between the two halves of your program?'
      }
      options={[
        {
          text: 'Because the other half needs nothing from the line, so the line can be changed or dropped at any time.',
          correct: true,
          why: 'Views in, owned values out. The parser looks at the line for a moment, and what leaves it stands on its own. No lifetimes cross the border, and tests can pass in plain text.',
        },
        {
          text: 'Because `String` is faster than `&str`.',
          why: 'It is slower to make. You pay a little for independence.',
        },
        {
          text: "Because an enum can't hold a `&str`.",
          why: "It can, with a lifetime: `enum Ticket<'a>`. Then every ticket is tied to its line. Sometimes worth it, not here.",
        },
      ]}
    />
  </>
);

export const theFinishedShell: Lesson = {
  slug: '10-the-finished-shell',
  title: 'The finished shell',
  summary: 'Tests, Ctrl-C, and one line followed through the whole program.',
  rust: 'lib and main, tests, signals',
  Body,
};
