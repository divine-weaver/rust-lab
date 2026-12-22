import { Quiz } from '../../../components/Quiz';
import { Steps } from '../../../components/Steps';
import { Terms } from '../../../components/Tables';
import { Code, P, Section, Sentences } from '../../../components/Text';
import type { Lesson } from '../../../lib/types';
import { PathSim } from '../sims/PathSim';

const Body = () => (
  <>
    <P
      text={
        'You ask for "the scissors". Someone checks the kitchen drawer, then the desk, then the garage, always in that order, and brings the first pair they find. `PATH` is that list of places, and `ls` is the scissors.'
      }
    />
    <Section title="Walk the list">
      <P text="`PATH` is one text with folders separated by colons. Pick a name and step through the search. Then change the order." />
      <PathSim />
    </Section>
    <Section title="What counts as found">
      <P
        text={
          "A name in a folder isn't enough. **It has to be a file, and it has to have an execute bit.** A folder called `notes` or a text file called `deploy` is skipped, and the search goes on."
        }
      />
      <P text="You know the bits from `ls -l`: three `x` places, for the owner, the group and everyone else. As a number they are `0o111`. The `0o` means octal, the same digits you give to `chmod`." />
      <P
        text={
          'Checking "any `x` bit" is close, but not the full truth: a file may be executable for its owner and not for you. The kernel has the last word when you really run it.'
        }
      />
    </Section>
    <Section title="You have attacked this before">
      <P text="A writable folder early in `PATH` is a classic privesc: drop your own `ls` there and wait. Click `/tmp/drop` above, then search for `ls`. Your shell will have exactly this behaviour, because that is what `PATH` means. The defence is in who can write to those folders." />
    </Section>
    <Section title="The tools you need">
      <Terms
        rows={[
          [
            'env::var_os("PATH")',
            "The variable's value, or `None` if it isn't set. The `_os` version accepts names that aren't valid text, which Linux allows.",
          ],
          [
            'env::split_paths(&value)',
            'Cuts it at the colons and hands you each folder as a `PathBuf`.',
          ],
          [
            'Path and PathBuf',
            'The same pair as `&str` and `String`, but for paths. `Path` is a view, `PathBuf` owns.',
          ],
          [
            'folder.join(name)',
            'A new path with a slash in the right place. The old one is not changed.',
          ],
          [
            'fs::metadata(&path)',
            'Asks the kernel about a file: type, size, permissions. It follows symlinks, and gives an error if nothing is there.',
          ],
          [
            'meta.permissions().mode()',
            'The permission bits as a number. Needs `use std::os::unix::fs::PermissionsExt;`.',
          ],
          [
            'a & b',
            'Keeps only the bits that are set in both numbers. `mode & 0o111` leaves just the execute bits.',
          ],
        ]}
      />
    </Section>
    <Section title="Start with sentences">
      <Sentences>
        {
          "To find a program by name:\n    get PATH, and if it isn't set, there is nothing to search\n    for each folder in it:\n        glue the folder and the name together\n        if that is a file with an execute bit, hand it back\n    nothing matched: hand back nothing"
        }
      </Sentences>
    </Section>
    <Section title="Build it">
      <Steps
        steps={[
          {
            title: 'Ask one question about one path',
            goal: 'A small function: is this path a program I could run?',
            nudge:
              'Three things can go wrong: nothing there, not a file, no execute bit. What should each one answer?',
            hint: 'Borrow the path and give back a `bool`. If `metadata` fails, the answer is simply no.',
            shape: {
              about: 'Is this file big?',
              code: 'fn is_big(path: &Path) -> bool {\n    match fs::metadata(path) {\n        Ok(meta) => meta.len() > 1_000_000,\n        Err(_) => false,\n    }\n}',
            },
          },
          {
            title: 'Write the first line of the search',
            goal: 'A name goes in. A full path comes out, or nothing.',
            nudge:
              'You will build the path inside the function. Can you lend out something you made in there?',
            hint: 'No, it is dropped when the function ends. So the result has to be the owning type.',
            shape: {
              about: 'Building text and handing it over:',
              code: 'fn greeting(name: &str) -> Option<String>',
            },
          },
          {
            title: 'Walk the folders',
            goal: 'Check each one, in order, and stop at the first match.',
            nudge: 'You leave from the middle of a loop with a result.',
            hint: 'A `for` loop over `split_paths`, a `join`, your question from step 1, and an early `return`.',
            shape: {
              about: 'The first long word:',
              code: 'for word in words {\n    if word.len() > 10 {\n        return Some(word);\n    }\n}\nNone',
            },
          },
          {
            title: 'Teach `type` the new answer',
            goal: 'Builtin first, then the search, then not found.',
            nudge:
              'Which one wins if there is also a program called `echo`? There is one on your machine.',
            hint: '`match` on the result of the search. A path prints with `path.display()`.',
            shape: {
              about: 'Using a result that may be missing:',
              code: 'match greeting("weaver") {\n    Some(text) => println!("{text}"),\n    None => println!("nobody"),\n}',
            },
          },
        ]}
      />
    </Section>
    <Section title="Check that it works">
      <Code>
        {
          '$ type ls\nls is /usr/bin/ls\n$ type echo\necho is a shell builtin\n$ type nope\nnope: not found'
        }
      </Code>
      <P text="Your folder for `ls` may differ. Compare with `command -v ls` in your normal shell. Then start your built program with a short list: `PATH=/tmp ./target/debug/mysh`. (Not through cargo, which needs `PATH` itself.) Now `type ls` should fail." />
      <h3>{"If it doesn't"}</h3>
      <Terms
        rows={[
          [
            "`PathBuf` doesn't implement `Display`",
            'Paths may not be valid text, so Rust makes you choose. Call `.display()`.',
          ],
          [
            'no method named `mode`',
            "The trait isn't in scope. The compiler suggests the exact `use` line.",
          ],
          [
            'it finds folders',
            'Check that it is a file before you look at the bits. Folders have `x` bits too.',
          ],
        ]}
      />
    </Section>
    <Quiz
      question={
        "Your search builds `full` with `folder.join(name)` inside the loop. Why can't the function give back `&Path`?"
      }
      options={[
        {
          text: "Because paths can't be borrowed.",
          why: 'They can. Your function in step 1 does it.',
        },
        {
          text: 'Because `full` is dropped when the function ends, so the borrow would point at nothing.',
          correct: true,
          why: 'A function can lend out something it was lent, but never something it made. What it made, it must hand over: `PathBuf`.',
        },
        {
          text: 'Because `&Path` is slower.',
          why: 'It is cheaper, which is why you use it for looking. The problem is who owns the text.',
        },
      ]}
    />
  </>
);

export const findingPrograms: Lesson = {
  slug: '03-finding-programs',
  title: 'Finding programs',
  summary: 'Walk PATH the way the real shell does.',
  rust: 'Option, Path, metadata',
  stages: ['Implement type', 'Locate executable files'],
  Body,
};
