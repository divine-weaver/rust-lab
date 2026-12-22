import { Quiz } from '../../../components/Quiz';
import { Steps } from '../../../components/Steps';
import { Terms } from '../../../components/Tables';
import { Code, P, Section, Sentences } from '../../../components/Text';
import type { Lesson } from '../../../lib/types';
import { ProcessSim } from '../sims/ProcessSim';

const Body = () => (
  <>
    <P
      text={
        'You run a workshop. A job comes in that you can\'t do yourself, so you clone yourself, and the clone puts on the specialist\'s uniform and becomes the specialist. You wait at the door. When the job is done, the clone leaves a note with a number on it: 0 for "all good", anything else for "something went wrong".'
      }
    />
    <P text="That is how a program starts on Linux. The clone is **fork**, the uniform is **exec**, waiting at the door is **wait**, and the number is the **exit status**." />
    <Section title="Watch it happen">
      <ProcessSim />
      <P text="Fork and exec are system calls. Rust wraps them in `Command`, so you never call them yourself. Rust may use a faster shortcut (`posix_spawn`), but the result is the same." />
    </Section>
    <Section title="Two ways to fail">
      <P
        text={
          "**The program never started**, or **it started and wasn't happy**. They look similar on screen and are completely different in your code."
        }
      />
      <Terms
        rows={[
          [
            'Err(error)',
            'It never ran: no such file, or permission denied. There is no exit status, because there was no process.',
          ],
          [
            'Ok(status), code 1 to 255',
            "It ran and ended with a number that isn't 0. The program already printed its own complaint.",
          ],
          [
            'Ok(status), no code',
            'A signal killed it, like a crash or Ctrl-C. `status.code()` gives `None`.',
          ],
        ]}
      />
      <P text="So a program that exits with 1 is **not** a Rust error. `grep` does it every time it finds nothing. Your shell must stay calm in all three cases." />
    </Section>
    <Section title="The tools you need">
      <Terms
        rows={[
          ['Command::new(name)', 'A description of a program to run. Nothing runs yet.'],
          [
            '.args(&list)',
            'Adds the arguments. Each String stays one argument, spaces included. No shell reads them again, so there is nothing to inject into.',
          ],
          [
            '.status()',
            'Start it, wait for it, and hand back how it ended. The child uses your screen and keyboard.',
          ],
          [
            '.spawn()',
            "Start it and **don't** wait. You get a `Child`. You need this one in lesson 8.",
          ],
          ['status.code()', 'The number, as an `Option<i32>`.'],
          ['eprintln!', 'Like `println!`, but on the error output. Complaints belong there.'],
        ]}
      />
    </Section>
    <Section title="Start with sentences">
      <Sentences>
        {
          'When the ticket is a program:\n    look for its name on PATH\n    not found: say so, and go back to the prompt\n    found: start it with its arguments and wait\n    if it could not start, print why, and go back to the prompt\n    remember how it ended'
        }
      </Sentences>
    </Section>
    <Section title="Build it">
      <Steps
        steps={[
          {
            title: 'Find before you run',
            goal: 'Use lesson 3. If the search comes back empty, print the message you already have.',
            nudge: "You don't need the path itself, only whether there is one.",
            hint: '`is_none()` answers that. Run the program by its **name**: `Command` searches PATH again, and the child sees the name you typed as its argument 0.',
            shape: {
              about: 'Checking before acting:',
              code: 'if find_key("garage").is_none() {\n    println!("no key");\n    return Ok(());\n}',
            },
          },
          {
            title: 'Start it and wait',
            goal: 'The program runs, its output appears, and only then comes the next prompt.',
            nudge: 'Read the tools list again. Which call waits?',
            hint: "Build the command, add the arguments, call `status()`. Lend the list, don't give it away.",
            shape: {
              about: 'Asking git for its version:',
              code: 'let status = Command::new("git").arg("--version").status();',
            },
          },
          {
            title: "Stay alive when it can't start",
            goal: 'A failed start prints a message and the shell goes on.',
            nudge: 'What would `?` do here? Is that what a shell should do?',
            hint: 'It would leave your function, and maybe the whole shell. Use `match`: print the error in one arm, handle the status in the other.',
            shape: {
              about: "A failure that isn't the end of the world:",
              code: 'match fs::read_to_string("notes.txt") {\n    Ok(text) => println!("{text}"),\n    Err(error) => eprintln!("notes.txt: {error}"),\n}',
            },
          },
          {
            title: 'Remember how it ended',
            goal: 'Keep the last exit status, so `exit` can pass it on later.',
            nudge: 'What do you store when there is no code?',
            hint: '`unwrap_or` gives a stand-in value for `None`. Shells use 128 plus the signal number. Any fixed value above 128 is fine for now.',
            shape: {
              about: 'A default for something missing:',
              code: 'let age: Option<u32> = None;\nlet shown = age.unwrap_or(0);',
            },
          },
        ]}
      />
    </Section>
    <Section title="Check that it works">
      <Code>
        {
          "$ uname -s\nLinux\n$ ls /nope\nls: cannot access '/nope': No such file or directory\n$ nope\nnope: command not found\n$ vim"
        }
      </Code>
      <P text="Yes, `vim` works. The child inherits your terminal, so full-screen programs run without any extra code. Leave it with `:q` and your prompt is back." />
      <h3>{"If it doesn't"}</h3>
      <Terms
        rows={[
          ['the prompt comes before the output', 'You used `spawn` and never waited.'],
          [
            'one unknown command ends the shell',
            'A `?` passed the error all the way up to `main`.',
          ],
          [
            'use of moved value: args',
            'You gave the list away and used it again. Lend it with `&`.',
          ],
        ]}
      />
    </Section>
    <Section title="Look it up yourself">
      <P text="Open the page for [std::process::Command](https://doc.rust-lang.org/std/process/struct.Command.html) and find the difference between `spawn`, `status` and `output`. Which one would hide the output of `ls` from the screen?" />
    </Section>
    <Quiz
      question="You type `grep root /etc/hostname` and it finds nothing, so it exits with 1. What does `status()` give you?"
      options={[
        {
          text: '`Err`, because the command failed.',
          why: '`Err` is only for "could not start it". This one started, worked and finished.',
        },
        {
          text: '`Ok`, holding a status whose code is 1.',
          correct: true,
          why: "Starting and waiting both worked, so it is `Ok`. What the number means is the program's business.",
        },
        {
          text: 'Nothing. Your program stops.',
          why: 'Only a panic, or an error you pass up to main, stops you.',
        },
      ]}
    />
  </>
);

export const runningAProgram: Lesson = {
  slug: '04-running-a-program',
  title: 'Running a program',
  summary: 'Start a child process and wait for it.',
  rust: 'Command, Result, exit status',
  stages: ['Run a program'],
  Body,
};
