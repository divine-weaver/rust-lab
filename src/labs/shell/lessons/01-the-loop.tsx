import { Quiz } from '../../../components/Quiz';
import { Steps } from '../../../components/Steps';
import { Terms } from '../../../components/Tables';
import { Code, P, Section, Sentences } from '../../../components/Text';
import type { Lesson } from '../../../lib/types';
import { LoopSim } from '../sims/LoopSim';

const Body = () => (
  <>
    <P
      text={
        'A shell is a clerk at a counter. The clerk says "next", listens to one request, answers it, and says "next" again until you leave. Today you build the clerk. It can\'t do anything yet, so every request gets "command not found".'
      }
    />
    <P text="That loop has a name: a **REPL**, for read, evaluate, print, loop." />
    <Section title="Try the clerk">
      <P text="Type a line and press Enter. Then untick the boxes one at a time and watch what breaks. These are the three bugs almost everyone writes first." />
      <LoopSim />
    </Section>
    <Section title="What happens underneath">
      <P
        text={
          '**The terminal keeps your line until you press Enter.** While you type and fix typos, your program is asleep inside `read`. Enter hands over the whole line at once, with a newline byte (`\\n`, number 10) at the end.'
        }
      />
      <P
        text={
          '**Ctrl-D sends no character.** On an empty line it makes `read` return with 0 bytes. That is how every program learns "there is no more input", and a file or a pipe says it the same way.'
        }
      />
      <P text="**Output waits too.** On a terminal, `print!` collects text and only pushes it out when it sees a newline. A prompt has no newline, so you push it yourself. That push is called a flush." />
    </Section>
    <Section title="The tools you need">
      <Terms
        rows={[
          ['String::new()', 'An empty, growable piece of text that you own.'],
          [
            'io::stdin().read_line(&mut line)?',
            'Waits for one line and **adds it to the end** of `line`. It hands back how many bytes it read. You lend the String with `&mut` because it has to change it.',
          ],
          [
            'io::stdout().flush()?',
            'Push out what is waiting. It needs `use std::io::Write;`, because `flush` belongs to the `Write` trait.',
          ],
          [
            'line.trim()',
            'A view of the same text without spaces and newlines at both ends. Nothing is copied. It gives you a `&str`.',
          ],
          [
            'loop, break, continue',
            'Go around forever, leave the loop, or jump to the next round.',
          ],
        ]}
      />
    </Section>
    <Section title="Start with sentences">
      <Sentences>
        {
          'Forever:\n    show the prompt, and make sure it is really on screen\n    read one line into an empty String\n    if nothing was read, the input is finished: leave\n    cut the newline off\n    if the line is empty, go around again\n    if it says exit, leave\n    otherwise say that the command was not found'
        }
      </Sentences>
    </Section>
    <Section title="Build it">
      <P text="Make the project once. The name `mysh` is only a suggestion. You need `anyhow` for errors, as in BitTorrent." />
      <Code>{'cd ~/code\ncargo new mysh\ncd mysh\ncargo add anyhow\nvim src/main.rs'}</Code>
      <P text="Try each step before you open a tab. Shape shows the same idea on a different problem, never your answer." />
      <Steps
        steps={[
          {
            title: 'Show a prompt',
            goal: 'A dollar sign and a space, with the cursor waiting on the same line.',
            nudge: "You know `println!`. What does it add that you don't want here?",
            hint: 'Use `print!`, then flush standard output. The flush can fail, so what goes at the end of that call?',
            shape: {
              about: 'A progress message that stays on one line:',
              code: 'print!("Loading... ");\nio::stdout().flush()?;',
            },
          },
          {
            title: 'Read one line',
            goal: "The user's text ends up in a String that you own.",
            nudge: 'Who owns the text, you or `read_line`? Who changes it?',
            hint: 'Make a `let mut` String first, then lend it. Keep the number that comes back, because the next step needs it.',
            shape: {
              about: 'Asking for a name:',
              code: 'let mut name = String::new();\nlet count = io::stdin().read_line(&mut name)?;',
            },
          },
          {
            title: 'Leave at the end of the input',
            goal: 'Ctrl-D and the end of a pipe both stop the shell.',
            nudge: 'An empty line still has one byte in it. Which one? So what does 0 mean?',
            hint: 'Compare the number from `read_line` with 0 and leave the loop.',
            shape: {
              about: 'Stop counting when a box is empty:',
              code: 'if apples == 0 {\n    break;\n}',
            },
          },
          {
            title: 'Answer',
            goal: 'Handle an empty line, `exit`, and everything else.',
            nudge: 'What does `line` end with? Would it be equal to `"exit"` as it is?',
            hint: 'Trim into a new name, then compare. An empty line should print nothing at all.',
            shape: {
              about: 'Answering a yes or no question:',
              code: 'let answer = name.trim();\nif answer == "yes" {\n    println!("ok");\n}',
            },
          },
          {
            title: 'Go around',
            goal: 'Wrap it in a loop, and decide which lines belong inside.',
            nudge:
              'You saw what happens when the old line is still there. Where does `String::new()` have to be?',
            hint: 'Everything goes inside the loop, the new String too. At the end of each round the old one is dropped and its memory is freed.',
            shape: {
              about: 'A fresh basket for each customer:',
              code: 'loop {\n    let mut basket = Vec::new();\n    basket.push("bread");\n}',
            },
          },
        ]}
      />
    </Section>
    <Section title="Check that it works">
      <Code>{'$ cargo run\n$ hello\nhello: command not found\n$\n$ exit'}</Code>
      <P
        text={
          "Then run it again and press Ctrl-D on an empty line. It should leave quietly. Last, feed it a file's worth of input with `printf 'one\\ntwo\\n' | cargo run`. It should answer twice and stop."
        }
      />
      <h3>{"If it doesn't"}</h3>
      <Terms
        rows={[
          ['the prompt shows up late', 'The flush is missing, or it comes after the read.'],
          ['"exit" is not found', 'You compared the raw line. It still ends with a newline.'],
          ['it prints prompts forever', 'You ignored the 0 that `read_line` gave you.'],
          [
            'no method named `flush`',
            "The trait isn't in scope: `use std::io::Write;`. Read the compiler's help line, it says so.",
          ],
        ]}
      />
    </Section>
    <Quiz
      question={
        '`trim()` gives you a view into `line`. You keep that view, then call `read_line(&mut line)` again while still using it. What happens?'
      }
      options={[
        {
          text: 'It compiles, and the view shows the new text.',
          why: 'That is what could happen in a language without the check. The String may move to a bigger piece of memory when it grows, and your view would point at the old place.',
        },
        {
          text: 'The compiler refuses.',
          correct: true,
          why: 'While a view exists and is still used, nobody may change the String. Growing it could move the text and leave the view pointing at nothing. This is the borrow rule: many readers, or one writer, never both.',
        },
        {
          text: 'It crashes when it runs.',
          why: 'It never gets to run. Rust finds this while compiling, because the view and the change overlap.',
        },
      ]}
    />
  </>
);

export const theLoop: Lesson = {
  slug: '01-the-loop',
  title: 'The loop',
  summary: 'Print a prompt, read a line, answer, repeat.',
  rust: 'String, read_line, flush',
  stages: ['Print a prompt', 'Handle invalid commands', 'Implement a REPL', 'Implement exit'],
  Body,
};
