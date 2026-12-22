import { Quiz } from '../../../components/Quiz';
import { Steps } from '../../../components/Steps';
import { Terms } from '../../../components/Tables';
import { Code, P, Section, Sentences } from '../../../components/Text';
import type { Lesson } from '../../../lib/types';
import { TicketSim } from '../sims/TicketSim';
import { WordsSim } from '../sims/WordsSim';

const Body = () => (
  <>
    <P
      text={
        'A waiter hears "one coffee, no sugar" and writes a ticket for the kitchen. The kitchen never sees the sentence, only the ticket. Your shell needs the same step: a line of text goes in, a clean ticket comes out.'
      }
    />
    <P text="The first word says what to do. The rest are its **arguments**. Commands the shell answers by itself are called **builtins**. Today you make three: `exit`, `echo` and `type`." />
    <Section title="Views and copies">
      <P
        text={
          'Cutting a line into words doesn\'t have to copy anything. Each word can be a **view**: "start at byte 5, 5 bytes long". Type a line, then end the round and see what is left.'
        }
      />
      <WordsSim />
      <P
        text={
          'A view is a `&str`. It is cheap, but it needs the `line` to stay alive. A copy is a `String`. It costs a bit of memory, but it can go anywhere.'
        }
      />
    </Section>
    <Section title="Which one goes on the ticket?">
      <P text="**Use views to look, and owned Strings to keep.** The ticket will travel through your program, so it owns its words." />
      <P
        text={
          "There's a second reason, coming in lesson 6. The input `'a'b` means the word `ab`, and that text isn't anywhere in the line. You can't have a view of something that doesn't exist, so you'd have to build a new String anyway."
        }
      />
    </Section>
    <Section title="Read the ticket">
      <P text="An `enum` is a type that is exactly one of several things. A ticket is an exit, **or** an echo with words, **or** a type question with a name. Pick a line and see which one it becomes." />
      <TicketSim />
    </Section>
    <Section title="The tools you need">
      <Terms
        rows={[
          [
            'line.split_whitespace()',
            'Hands you the words one by one, as views. Any number of spaces counts as one gap. It is an iterator, so nothing happens until you ask for a word.',
          ],
          [
            'words.next()',
            'The next word, as an `Option`: `Some(word)`, or `None` when there are no more.',
          ],
          ['word.to_string()', 'Copy a view into a new String that you own.'],
          ['enum', 'A type that is one of several variants. Each variant can carry its own data.'],
          [
            'match value { }',
            'Look at a value and choose an arm. The compiler checks that you covered every case.',
          ],
          [
            'list.join(" ")',
            'Glue a list of Strings into one, with the text you give between them.',
          ],
        ]}
      />
    </Section>
    <Section title="Start with sentences">
      <Sentences>
        {
          'To read a line into a ticket:\n    cut it into words\n    take the first one, if there is one\n    collect the others into my own Strings\n    look at the first word and choose the ticket\n\nTo run a ticket:\n    exit: tell the loop to stop\n    echo: print the words with one space between them\n    type: say if the name is a builtin or not found\n    anything else: command not found'
        }
      </Sentences>
    </Section>
    <Section title="Build it">
      <Steps
        steps={[
          {
            title: 'Describe the ticket',
            goal: "Write the enum. Four variants: exit, echo, type, and a program the shell doesn't know.",
            nudge: 'What does each one need to carry? `exit` needs nothing.',
            hint: 'Echo carries a list. Type carries one name. The unknown program carries its name and its arguments, because lesson 4 will run it.',
            shape: {
              about: 'Orders in a small shop:',
              code: 'enum Order {\n    Close,\n    Sell(String),\n    Restock { item: String, amount: u32 },\n}',
            },
          },
          {
            title: 'Write the first line of the parser',
            goal: 'One line of text goes in. A ticket comes out, or nothing if the line was empty.',
            nudge: 'Does the parser change the text? Does it keep it?',
            hint: 'Take a `&str`. For "a ticket or nothing", you met the type in the tools list: `Option`.',
            shape: {
              about: 'A function that may find nothing:',
              code: 'fn first_digit(text: &str) -> Option<char>',
            },
          },
          {
            title: 'Take the first word, collect the rest',
            goal: 'The first word stays a view. The others become your own Strings.',
            nudge: 'What if there is no first word? You want to leave right there with `None`.',
            hint: '`?` also works on an `Option`: it leaves the function with `None`. For the rest, `map` each view to a String, then `collect`.',
            shape: {
              about: 'Splitting a list of numbers:',
              code: 'let mut parts = "3 10 20".split(\' \');\nlet head = parts.next()?;\nlet rest: Vec<u32> = parts.map(|p| p.len() as u32).collect();',
            },
          },
          {
            title: 'Choose the variant',
            goal: 'Turn the first word into the right ticket.',
            nudge: 'You are comparing one value with several texts.',
            hint: '`match` on the first word. The last arm catches every other name and needs its own copy of it.',
            shape: {
              about: 'Reading a traffic light:',
              code: 'match colour {\n    "red" => Light::Stop,\n    "green" => Light::Go,\n    other => Light::Broken(other.to_string()),\n}',
            },
          },
          {
            title: 'Run the ticket',
            goal: 'A second function does the work. The loop only connects the two.',
            nudge: 'How does the loop learn that it should stop?',
            hint: 'Take the ticket by value, because it is used once. Give back a `bool`, or a small enum that says continue or stop.',
            shape: {
              about: 'Serving an order and saying if the shop stays open:',
              code: 'fn serve(order: Order) -> bool {\n    match order {\n        Order::Close => false,\n        Order::Sell(item) => { println!("sold {item}"); true }\n        Order::Restock { item, amount } => { println!("{item} +{amount}"); true }\n    }\n}',
            },
          },
        ]}
      />
    </Section>
    <Section title="Check that it works">
      <Code>
        {
          '$ echo hello   world\nhello world\n$ type echo\necho is a shell builtin\n$ type nope\nnope: not found\n$ nope\nnope: command not found'
        }
      </Code>
      <h3>{"If it doesn't"}</h3>
      <Terms
        rows={[
          [
            'expected String, found &str',
            'The ticket wants its own copy and you gave it a view. Which call makes a copy?',
          ],
          ['non-exhaustive patterns', 'A variant has no arm. The error names it.'],
          ['echo prints ["hello", "world"]', 'You printed the list with `{:?}`. Join it first.'],
          [
            'type annotations needed',
            '`collect` can build many things. Write the type you want after the name.',
          ],
        ]}
      />
    </Section>
    <Quiz
      question="You have `Echo(words)` and you call `run(ticket)`. On the next line you print `ticket` again. What does the compiler say?"
      options={[
        {
          text: 'Fine. `run` only looked at it.',
          why: 'It would be fine if `run` took `&ticket`. Here you handed the ticket over.',
        },
        {
          text: 'It refuses: the ticket was moved into `run`.',
          correct: true,
          why: '`run` owns the ticket now, and drops it when it returns. If you still need it, lend it with `&`. If not, moving is the honest choice.',
        },
        {
          text: 'Fine. Rust copies it for you.',
          why: 'Only small, simple types like numbers are copied by themselves. A String or a Vec moves, and a real copy needs `clone()` written out.',
        },
      ]}
    />
  </>
);

export const wordsToCommands: Lesson = {
  slug: '02-words-to-commands',
  title: 'From words to a command',
  summary: 'Cut the line into words and decide what was asked.',
  rust: '&str vs String, enum, match',
  stages: ['Implement echo', 'Implement type (builtins only)'],
  Body,
};
