import { Quiz } from '../../../components/Quiz';
import { Steps } from '../../../components/Steps';
import { Facts, Table, Terms } from '../../../components/Tables';
import { P, Section, Sentences } from '../../../components/Text';
import type { Lesson } from '../../../lib/types';
import { QuoteSim } from '../sims/QuoteSim';

const Body = () => (
  <>
    <P
      text={
        'Think of reading a script out loud. Normally a space means "next word". Then you hit an opening quote, and until the closing one you\'re in a different mood: spaces are just part of the line. You never look at the whole page. You read one character, and remember which mood you\'re in.'
      }
    />
    <P text="That is a **state machine**: a current state, one input at a time, and a rule for each pair. It is how shells, compilers and network parsers read things." />
    <Section title="Read it one character at a time">
      <P text="Pick a line or write your own. Before each click, guess what will change." />
      <QuoteSim />
    </Section>
    <Section title="The rules">
      <Facts
        rows={[
          [
            'Outside quotes',
            'A space ends the word. `\'` and `"` open quotes. `\\` makes the next character plain text.',
          ],
          ['Inside single quotes', "Everything is plain text, the backslash too. Only `'` closes."],
          [
            'Inside double quotes',
            '`"` closes. A backslash only protects `"`, `\\`, `$` and a backtick. In front of anything else it stays as text.',
          ],
        ]}
      />
    </Section>
    <Section title="Two traps">
      <P
        text={
          "**Quotes don't end a word.** `'a'b\"c\"` is one word, `abc`. Only a space outside quotes ends it."
        }
      />
      <P
        text={
          '**An empty word is still a word.** `echo "" x` has two arguments, and the first one is empty. So "the current word has no letters" and "there is no current word" are different facts. You need to remember both.'
        }
      />
    </Section>
    <Section title="The tools you need">
      <Terms
        rows={[
          ['line.chars()', 'Hands you the characters one by one.'],
          [
            'let mut it = line.chars(); it.next()',
            'Take the next character yourself. You need this for the backslash, because one rule eats two characters.',
          ],
          [
            'it.peekable(), it.peek()',
            'Look at the next character without taking it. Useful for a backslash in double quotes.',
          ],
          [
            'enum Mode',
            'Three variants and no data. Add `#[derive(Clone, Copy, PartialEq)]` above it, so you can copy and compare it like a number.',
          ],
          ['word.push(c)', 'Add one character to the end of a String.'],
          [
            'std::mem::take(&mut word)',
            'Take the String out and leave an empty one in its place. No copy.',
          ],
        ]}
      />
    </Section>
    <Section title="Start with sentences">
      <Sentences>
        {
          "Start outside quotes, with no word open and an empty list.\nFor each character:\n    in single quotes: a ' closes them, anything else is text\n    in double quotes: a \" closes them, a \\ may protect the next\n                      character, anything else is text\n    outside:          a space ends the open word, a quote changes\n                      the mode, a \\ protects the next character,\n                      anything else is text\nAt the end:\n    still inside quotes: that's an error\n    a word is open: put it in the list"
        }
      </Sentences>
    </Section>
    <Section title="Build it">
      <P
        text={
          "Give this its own file, `src/words.rs`, and add `mod words;` at the top of `main.rs`. It touches no files and starts no programs, so it's the easiest part of your shell to test."
        }
      />
      <Steps
        steps={[
          {
            title: 'Name the modes',
            goal: 'An enum for "which mood am I in".',
            nudge: 'How many moods did the simulator show?',
            hint: 'Three. They carry no data.',
            shape: {
              about: 'A door:',
              code: '#[derive(Clone, Copy, PartialEq)]\nenum Door {\n    Open,\n    Closed,\n    Locked,\n}',
            },
          },
          {
            title: 'Write the first line of the function',
            goal: 'A line goes in. A list of words comes out, or an error.',
            nudge: "Can the words be views into the line? Look at `'a'b`.",
            hint: "No, that text isn't in the line. So: owned Strings, in a list, inside a `Result`.",
            shape: {
              about: 'Reading numbers that may be wrong:',
              code: 'fn read_scores(text: &str) -> anyhow::Result<Vec<u32>>',
            },
          },
          {
            title: 'The loop and the easy mode',
            goal: 'Get single quotes and spaces right. Leave backslashes out.',
            nudge: 'What are the four things you have to remember between two characters?',
            hint: 'The mode, the word so far, whether a word is open, and the finished list. Then one `match` on the mode and the character together.',
            shape: {
              about: 'Matching on two things at once, for the door:',
              code: 'match (door, action) {\n    (Door::Closed, \'o\') => door = Door::Open,\n    (Door::Locked, _) => println!("locked"),\n    (_, other) => println!("ignored {other}"),\n}',
            },
          },
          {
            title: 'End a word',
            goal: 'Move the word into the list and start a new one.',
            nudge: 'If you push `word`, who owns it afterwards? Can you still add letters to it?',
            hint: "The list owns it, so the compiler complains on the next round. `mem::take` moves the text out and leaves a fresh empty String. Don't forget to say that no word is open.",
            shape: {
              about: 'Sending a full box and starting a new one:',
              code: 'shipped.push(std::mem::take(&mut current_box));',
            },
          },
          {
            title: 'Double quotes and the backslash',
            goal: 'The two rules that look at the next character.',
            nudge: 'What if the line ends right after a backslash?',
            hint: 'Outside: take the next character and keep it, or fail if there is none. In double quotes: peek first, and only drop the backslash if it protects something.',
            shape: {
              about: 'Peeking at a price like 3k:',
              code: "if it.peek() == Some(&'k') {\n    it.next();\n    price *= 1000;\n}",
            },
          },
          {
            title: 'Finish the line',
            goal: 'Two last checks after the loop.',
            nudge: 'There may be a word still open. And you may still be inside quotes.',
            hint: 'Any mode except "outside" is an error, with `bail!`. Then push the last word if one is open.',
            shape: {
              about: 'Closing time:',
              code: 'if door != Door::Locked {\n    bail!("someone left the door open");\n}',
            },
          },
        ]}
      />
    </Section>
    <Section title="Check that it works">
      <P text="Write the tests first this time. Put them in `src/words.rs` for now. Use the simulator to get the expected words, then turn each line into one test." />
      <Table
        head={['Line', 'Words']}
        rows={[
          ["`echo 'a   b'`", 'echo, a   b'],
          ['`echo \'a\'b"c"`', 'echo, abc'],
          ['`echo "" x`', 'echo, an empty word, x'],
          ['`echo a\\ b`', 'echo, a b'],
          ["`echo 'a\\b'`", 'echo, a\\b'],
          ['`echo "say \\"hi\\""`', 'echo, say "hi"'],
          ["`echo 'oops`", 'an error'],
        ]}
      />
      <P text="Run them with `cargo test`. Then replace `split_whitespace` with your new function and try the same lines in your shell." />
      <h3>{"If it doesn't"}</h3>
      <Terms
        rows={[
          [
            'value moved in previous iteration of loop',
            'You pushed the word itself. Use `mem::take`.',
          ],
          [
            'echo "" x prints only x',
            'You end a word only when it has letters. Track "a word is open" on its own.',
          ],
          [
            'the for loop owns the iterator',
            "`for c in it` takes it away, so you can't call `it.next()` inside. Use `while let Some(c) = it.next()`.",
          ],
        ]}
      />
    </Section>
    <Quiz
      question={'Why `mem::take(&mut word)` and not `word.clone()`?'}
      options={[
        {
          text: 'Both work. `clone` copies the text, and you would still have to empty `word` yourself.',
          correct: true,
          why: "Right. `take` does both in one move: the old text goes to the list with no copy, and an empty String stays behind. An empty String doesn't even need heap memory.",
        },
        {
          text: "`clone` doesn't compile here.",
          why: 'It compiles. Then the next word would start with the old letters, unless you clear it.',
        },
        {
          text: '`take` is only for loops.',
          why: 'It works anywhere you hold a `&mut` to something and want to own what is inside.',
        },
      ]}
    />
  </>
);

export const quotes: Lesson = {
  slug: '06-quotes',
  title: 'Quotes',
  summary: 'Read the line one character at a time.',
  rust: 'state machine, mem::take',
  stages: [
    'Single quotes',
    'Double quotes',
    'Backslash outside quotes',
    'Backslash within single quotes',
    'Backslash within double quotes',
    'Executing a quoted executable',
  ],
  Body,
};
