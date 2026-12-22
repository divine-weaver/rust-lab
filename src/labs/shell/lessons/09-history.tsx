import { Quiz } from '../../../components/Quiz';
import { Steps } from '../../../components/Steps';
import { Terms } from '../../../components/Tables';
import { Code, P, Section, Sentences } from '../../../components/Text';
import type { Lesson } from '../../../lib/types';
import { HistorySim } from '../sims/HistorySim';

const Body = () => (
  <>
    <P
      text={
        "A ship's log. Every order is written down in sequence. The captain can flip back a page to repeat an order, and flip forward again to the blank page where today's order is half written. When the ship docks, the log goes into a drawer, so it's still there tomorrow."
      }
    />
    <Section title="Flip through it">
      <P text="Type commands and press Enter. Use the up and down arrows. Then type half a command, go up, and come back down: your half command must still be there." />
      <HistorySim />
      <P
        text={
          '**Two numbers do all the work.** `cursor` says which entry you\'re looking at, and one past the last entry means "my own new line". `saved` says how many entries are already in the file, so `-a` adds only the new ones.'
        }
      />
    </Section>
    <Section title="Where do arrow keys come from?">
      <P
        text={
          "In lesson 1 the terminal kept your line until Enter. That's nice for typing, but it means your program never hears about an arrow key. To react to single keys, you switch the terminal to **raw mode**: every key goes straight to you, and you draw everything yourself, including backspace."
        }
      />
      <P text="That is a project of its own, so use a crate. **rustyline** gives you a line with editing and arrow keys. You keep your own list for the `history` command." />
    </Section>
    <Section title="The tools you need">
      <Terms
        rows={[
          [
            'DefaultEditor::new()?',
            'The line editor. Make one, before the loop, because it remembers the history. It needs `let mut`.',
          ],
          [
            'editor.readline("$ ")',
            'Shows the prompt, handles the keys, and gives you the line without its newline. It replaces your prompt, flush and `read_line`.',
          ],
          [
            'ReadlineError::Eof, ReadlineError::Interrupted',
            'Ctrl-D and Ctrl-C arrive as errors. Eof leaves the shell. Interrupted just means "new prompt".',
          ],
          ['editor.add_history_entry(&line)?', 'Adds a line to what the arrow keys walk through.'],
          [
            'list.iter().enumerate()',
            'Hands you pairs: the position and the item. Positions start at 0.',
          ],
          ['.skip(n)', 'Ignore the first n items.'],
          [
            'a.saturating_sub(b)',
            'Minus that stops at 0. A plain `3 - 5` on a `usize` panics in a debug build.',
          ],
          ['{:>5}', 'In a format string: at least 5 wide, pushed to the right.'],
        ]}
      />
    </Section>
    <Section title="Start with sentences">
      <Sentences>
        {
          "At the start:\n    load the lines from the history file, if there is one\nEach round:\n    read a line with the editor\n    if it isn't empty, add it to the editor and to my own list\nhistory    : print every entry with its number\nhistory 5  : print the last five, with their real numbers\nAt the end:\n    add the new entries to the file"
        }
      </Sentences>
    </Section>
    <Section title="Build it">
      <Code>{'cargo add rustyline'}</Code>
      <Steps
        steps={[
          {
            title: 'Swap the reader',
            goal: 'The shell works as before, but the arrow keys do something.',
            nudge: 'What used to be "0 bytes read" is now something else.',
            hint: '`match` on what `readline` gives you: a line, Interrupted, Eof, or any other error. Think about what each one should do to the loop.',
            shape: {
              about: 'Several kinds of failure:',
              code: 'match open_shop() {\n    Ok(shop) => shop.serve(),\n    Err(ShopError::Holiday) => continue,\n    Err(ShopError::Closed) => break,\n    Err(other) => return Err(other.into()),\n}',
            },
          },
          {
            title: 'Write it down',
            goal: "Every line that isn't empty goes into the editor and into your own list.",
            nudge: 'Two places want the text. Who gets a view, who gets the String?',
            hint: 'Look at what each one asks for. Lend it to the first, then move it into the last. If you still need it after that, move it at the very end of the round.',
            shape: {
              about: 'Read it out, then file it:',
              code: 'println!("{note}");\nfolder.push(note);',
            },
          },
          {
            title: 'Print it with numbers',
            goal: '`history`, and `history 5`.',
            nudge: 'The last 2 of 3 entries are numbers 2 and 3, not 1 and 2.',
            hint: 'Number first, then skip. How many to skip? The length minus n, but never below 0.',
            shape: {
              about: 'The last few pages of a book:',
              code: 'for (i, page) in pages.iter().enumerate().skip(pages.len().saturating_sub(3)) {\n    println!("{:>4}: {}", i + 1, page);\n}',
            },
          },
          {
            title: 'Read the file at the start',
            goal: 'A missing file is normal. It only means this is the first time.',
            nudge: 'Which errors do you ignore, and which do you show?',
            hint: 'NotFound is fine and gives an empty list. Print anything else. `text.lines()` gives you views, so copy them.',
            shape: {
              about: 'A file that may not exist:',
              code: 'match fs::read_to_string("scores.txt") {\n    Ok(text) => text.lines().map(|l| l.to_string()).collect(),\n    Err(error) if error.kind() == ErrorKind::NotFound => Vec::new(),\n    Err(error) => return Err(error.into()),\n}',
            },
          },
          {
            title: 'Save the new ones',
            goal: "Only what isn't in the file yet, added to its end.",
            nudge: 'What if two shells are open and both rewrite the whole file?',
            hint: "The last one wins and the other's commands are lost. So append. Slice your list from `saved` to the end, write each line, then move `saved` up.",
            shape: {
              about: 'Sending only the new letters:',
              code: 'for letter in &letters[sent..] {\n    writeln!(post, "{letter}")?;\n}\nsent = letters.len();',
            },
          },
        ]}
      />
    </Section>
    <Section title="Check that it works">
      <Code>
        {'$ echo one\none\n$ echo two\ntwo\n$ history 2\n    2  echo two\n    3  history 2'}
      </Code>
      <P
        text={
          "Then press the up arrow, leave with `exit`, start again, and press it once more. Yesterday's commands are back."
        }
      />
      <h3>{"If it doesn't"}</h3>
      <Terms
        rows={[
          [
            'attempt to subtract with overflow',
            'More entries asked for than you have. Use `saturating_sub`.',
          ],
          [
            'every start doubles the file',
            'You append all entries. The loaded ones are already in there, so `saved` must start at their count.',
          ],
          [
            'borrow of moved value: line',
            'You pushed it into the list and used it afterwards. Change the order.',
          ],
        ]}
      />
    </Section>
    <Section title={"Read a crate's source"}>
      <P
        text={
          "Which keys does rustyline know? Don't guess, look. The source is on your disk after the first build:"
        }
      />
      <Code>
        {
          'ls ~/.cargo/registry/src/*/ | grep rustyline\nvim ~/.cargo/registry/src/*/rustyline-*/src/keymap.rs'
        }
      </Code>
      <P
        text={
          "Search for `'R'`. You're looking for what Ctrl-R does. You don't need to understand the file, only find the place where a key becomes an action."
        }
      />
    </Section>
    <Section title="A thought for the pentester">
      <P
        text={
          "You have read other people's `.bash_history` and found passwords. Now you're the one writing that file. Bash can skip lines that start with a space (`HISTCONTROL=ignorespace`), and the file should only be readable by its owner. Decide what yours does."
        }
      />
    </Section>
    <Quiz
      question={
        "`for entry in entries` prints the history once. The next `history` doesn't compile. Why?"
      }
      options={[
        {
          text: 'The loop moved the list, and used it up.',
          correct: true,
          why: 'Without `&`, a `for` loop takes the whole Vec and hands you the items to keep. Afterwards there is no list. `for entry in &entries` only lends them.',
        },
        {
          text: 'A Vec can only be read once.',
          why: 'It can be read as often as you like, as long as you lend it.',
        },
        {
          text: 'You need `let mut`.',
          why: "Reading doesn't need `mut`. The question is who owns the list after the loop.",
        },
      ]}
    />
  </>
);

export const history: Lesson = {
  slug: '09-history',
  title: 'History',
  summary: 'Up arrow, a history command, and a file that survives.',
  rust: 'a crate, usize, Vec',
  stages: [
    'The history builtin',
    'Listing history',
    'Limiting history entries',
    'Up-arrow navigation',
    'Down-arrow navigation',
    'Executing commands from history',
    'Read history from file',
    'Write history to file',
    'Append history to file',
    'Read history on startup',
    'Write history on exit',
    'Append history on exit',
  ],
  Body,
};
