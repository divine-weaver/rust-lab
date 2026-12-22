import { Quiz } from '../../../components/Quiz';
import { Steps } from '../../../components/Steps';
import { Terms } from '../../../components/Tables';
import { Code, P, Section, Sentences } from '../../../components/Text';
import type { Lesson } from '../../../lib/types';
import { RedirectSim } from '../sims/RedirectSim';

const Body = () => (
  <>
    <P
      text={
        "Picture a program with three numbered pipes sticking out of it. Number 0 is where it drinks, number 1 is where it pours results, number 2 is where it pours complaints. The program never asks what is on the other end. Normally it's your terminal. With `>`, you put a bucket under pipe 1."
      }
    />
    <P text="The numbers are **file descriptors**. You met one in BitTorrent: `TcpStream` is a file descriptor too, with a network connection on the other end." />
    <Section title="Follow the numbers">
      <P text="Each process has its own table. Pick a command and watch which rows change, and in which process." />
      <RedirectSim />
      <P
        text={
          "**The file is opened by the shell, before the program runs.** The program has no idea. That's why every program in the world supports `>` without writing a line of code for it."
        }
      />
      <P
        text={
          "In Rust you don't touch the numbers. You open a `File` and give it to the `Command`. The library does the moving between fork and exec."
        }
      />
    </Section>
    <Section title="Your line has operators now">
      <P
        text={
          'Until now a line was a list of words. `>` isn\'t a word, it\'s an order to the shell. But `echo ">"` must still print one. **So the part that knows about quotes has to decide.** That is your word reader from lesson 6: only a bare `>`, outside quotes, is an operator.'
        }
      />
      <Terms
        rows={[
          ['> or 1>', 'Results go to the file. The file is emptied first.'],
          ['>> or 1>>', 'Results are added to the end of the file.'],
          ['2> and 2>>', 'The same, for complaints.'],
          [
            '2 >',
            'With a space in between, the 2 is an ordinary argument. The operator is a plain `>`.',
          ],
        ]}
      />
    </Section>
    <Section title="The tools you need">
      <Terms
        rows={[
          ['File::create(path)?', 'Opens for writing. Makes the file, or empties it if it exists.'],
          [
            'OpenOptions::new().append(true).create(true).open(path)?',
            'The long form, where you choose. This one adds at the end.',
          ],
          [
            'command.stdout(file)',
            "The program's descriptor 1 will be this file. It takes the `File` **by value**. `stderr` does the same for 2.",
          ],
          ['writeln!(out, "...")?', 'Like `println!`, but into anything you can write to.'],
          [
            '&mut dyn Write',
            '"Something I can write to, I don\'t care what." The screen, a file, or a list of bytes in a test.',
          ],
        ]}
      />
    </Section>
    <Section title="Start with sentences">
      <Sentences>
        {
          "While reading the line:\n    a bare > ends the open word and becomes a redirect\n    if that open word was exactly 1 or 2, it was the descriptor number\n\nWhile building the ticket:\n    the word after a redirect is a file name, not an argument\n    if there is no such word, that's an error\n\nBefore running:\n    open the file, emptied for > or at its end for >>\n    give it to the program as its output or its error output\n    for a builtin, write into it yourself"
        }
      </Sentences>
    </Section>
    <Section title="Build it">
      <Steps
        steps={[
          {
            title: 'Tokens, not words',
            goal: 'Your reader gives back a list where each item is a word or an operator.',
            nudge: 'One of several things, some carrying data. You know this one.',
            hint: 'An enum: a word with its text, and a redirect with the descriptor number and whether it appends.',
            shape: {
              about: 'Reading a sum like 3 + 4:',
              code: 'enum Piece {\n    Number(u32),\n    Plus,\n    Minus,\n}',
            },
          },
          {
            title: 'Spot the operator',
            goal: 'Only outside quotes. Handle `>`, `>>` and a 1 or 2 glued in front.',
            nudge: 'How does `2>` differ from `"2">`? What must you remember about the open word?',
            hint: 'Peek for the second `>`. For the number, check that the open word is exactly 1 or 2 and that no part of it was quoted or escaped. One more `bool`.',
            shape: {
              about: 'One sign or two:',
              code: "let double = it.peek() == Some(&'=');\nif double {\n    it.next();\n}",
            },
          },
          {
            title: 'Give the ticket its redirects',
            goal: 'File names leave the argument list and move to a list of their own.',
            nudge: 'You walk the tokens, and one of them needs the next one.',
            hint: 'Loop with `while let Some(token) = tokens.next()`. On a redirect, call `next()` again and expect a word.',
            shape: {
              about: 'A flag that needs a value:',
              code: 'match parts.next() {\n    Some(value) => settings.push(value),\n    None => bail!("a value is missing"),\n}',
            },
          },
          {
            title: 'Open and hand over',
            goal: 'The program writes into the file.',
            nudge: 'After `command.stdout(file)`, can you still use `file`?',
            hint: "No, it was moved. That is what you want: the shell shouldn't keep it. If the file can't be opened, don't run the program at all.",
            shape: {
              about: 'Moving a value into a builder:',
              code: 'let paint = Paint::new("blue");\nlet mut wall = Wall::new();\nwall.cover_with(paint);',
            },
          },
          {
            title: 'Builtins too',
            goal: '`echo hi > f` has no child process, so you do it yourself.',
            nudge: 'Your echo uses `println!`, which always means the screen.',
            hint: 'Give your builtins one more parameter: where to write. The caller passes the screen or the file.',
            shape: {
              about: "A greeting that doesn't care where it goes:",
              code: 'fn greet(out: &mut dyn Write, name: &str) -> io::Result<()> {\n    writeln!(out, "hello {name}")\n}',
            },
          },
        ]}
      />
    </Section>
    <Section title="Check that it works">
      <Code>
        {
          '$ ls /tmp > out.txt\n$ cat out.txt\n$ echo one > n.txt\n$ echo two >> n.txt\n$ cat n.txt\none\ntwo\n$ ls /nope 2> err.txt\n$ cat err.txt\nls: cannot access \'/nope\': No such file or directory\n$ echo "a > b"\na > b'
        }
      </Code>
      <h3>{"If it doesn't"}</h3>
      <Terms
        rows={[
          [
            'the file name shows up as an argument',
            "`ls: cannot access 'out.txt'` means the redirect stayed in the argument list.",
          ],
          ['>> empties the file', 'You used `File::create` for both.'],
          [
            'use of moved value: file',
            'You gave it to the command. If both 1 and 2 must go to one file, look up `try_clone`.',
          ],
        ]}
      />
    </Section>
    <Quiz
      question={'`sort names.txt > names.txt` leaves you with an empty file. Why?'}
      options={[
        {
          text: '`sort` has a bug.',
          why: 'It never had a chance. Look at the order of the steps in the simulator.',
        },
        {
          text: 'The shell opens and empties the file before `sort` starts reading.',
          correct: true,
          why: 'Opening for `>` cuts the file to zero, and that happens before exec. `sort` then reads an empty file. Your own shell will do the same, and that is correct.',
        },
        {
          text: 'The kernel forbids reading and writing one file.',
          why: 'It allows it. Here the content was already gone.',
        },
      ]}
    />
  </>
);

export const redirection: Lesson = {
  slug: '07-redirection',
  title: 'Sending output to files',
  summary: 'Move file descriptors around.',
  rust: 'File, Stdio, moving ownership',
  stages: ['Redirect stdout', 'Redirect stderr', 'Append stdout', 'Append stderr'],
  Body,
};
