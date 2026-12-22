import { Quiz } from '../../../components/Quiz';
import { Steps } from '../../../components/Steps';
import { Terms } from '../../../components/Tables';
import { Code, P, Section, Sentences } from '../../../components/Text';
import type { Lesson } from '../../../lib/types';
import { MoveSim } from '../sims/MoveSim';
import { WalkSim } from '../sims/WalkSim';

const Body = () => (
  <>
    <P
      text={
        'Every process stands in one folder, like a person stands in one room. "The box on the left" means something different in each room, and so does `notes.txt`. When a process starts a child, the child starts in the same room. After that, each one walks alone.'
      }
    />
    <Section title={"Why cd can't be a program"}>
      <P text="You could write a program called `cd`. It would run fine and change nothing. Step through both versions." />
      <MoveSim />
      <P text="**The current folder belongs to the process, and no process can move another one.** So the shell has to move itself. That is the reason builtins exist at all: some things only work from the inside." />
    </Section>
    <Section title="Reading a path">
      <P
        text={
          'A path that starts with `/` starts at the top. Any other path starts in the room you\'re standing in. `.` means "here" and `..` means "one up". Type a path and walk it.'
        }
      />
      <WalkSim />
      <P
        text={
          "The kernel does this walk for you, so you don't write it. There's one exception: **`~` means nothing to the kernel.** The shell swaps it for your home folder before anyone else sees it."
        }
      />
    </Section>
    <Section title="The tools you need">
      <Terms
        rows={[
          [
            'env::current_dir()?',
            "Asks the kernel for this process's folder. You get an owned `PathBuf`. It can fail, for example if someone deleted the folder under you.",
          ],
          [
            'env::set_current_dir(&target)',
            'Moves this process. It wraps the `chdir` system call.',
          ],
          ['env::var_os("HOME")', 'Your home folder, or `None`.'],
          [
            'text.strip_prefix("~/")',
            '`Some(rest)` if the text starts with that, otherwise `None`. The rest is a view, nothing is copied.',
          ],
          [
            'error.kind()',
            'The sort of I/O error, like `ErrorKind::NotFound`, so you can choose your own words for it.',
          ],
        ]}
      />
    </Section>
    <Section title="Start with sentences">
      <Sentences>
        {
          "pwd: ask which folder I'm in, and print it\n\ncd:\n    no argument, or ~ : the target is HOME\n    starts with ~/    : the target is HOME plus the rest\n    anything else     : the target is what was typed\n    move there\n    if that fails, print the reason and stay where I am"
        }
      </Sentences>
    </Section>
    <Section title="Build it">
      <Steps
        steps={[
          {
            title: 'Two new tickets',
            goal: 'Add `pwd` and `cd` to your enum, your parser, and the list that `type` uses.',
            nudge: 'Add them to the enum first and let the compiler tell you what is missing.',
            hint: '`cd` may come with no argument at all. Which type says "maybe a String"?',
            shape: {
              about: 'A ticket with something optional:',
              code: 'enum Order {\n    Close,\n    Sell(String),\n    Discount(Option<String>),\n}',
            },
          },
          {
            title: 'Print where you are',
            goal: '`pwd` in one or two lines.',
            nudge: 'You printed a path in lesson 3.',
            hint: '`current_dir`, then `display()`.',
            shape: {
              about: 'Printing the path of this very program:',
              code: 'let me = env::current_exe()?;\nprintln!("{}", me.display());',
            },
          },
          {
            title: 'Work out the target',
            goal: 'A function from "what was typed" to "where to go". It moves nothing yet.',
            nudge: 'Why is it nice that this part has no side effects? Think about lesson 10.',
            hint: 'Because you can test it without moving anywhere. Give it the typed text and the home folder, and get back an owned `PathBuf`.',
            shape: {
              about: 'Filling in a default folder:',
              code: 'fn log_path(name: Option<&str>, base: &Path) -> PathBuf {\n    match name {\n        None => base.join("default.log"),\n        Some(name) => base.join(name),\n    }\n}',
            },
          },
          {
            title: 'Move, or explain',
            goal: 'Move there. If it fails, say why in the classic form.',
            nudge: "Use the same pattern as the program that couldn't start.",
            hint: '`if let Err(error) = ...` is a `match` with only one arm you care about. Rust\'s own message ends in "(os error 2)", so match on `kind()` if you want the exact classic text.',
            shape: {
              about: 'Only caring about the failure:',
              code: 'if let Err(error) = fs::remove_file("old.log") {\n    eprintln!("old.log: {error}");\n}',
            },
          },
        ]}
      />
    </Section>
    <Section title="Check that it works">
      <Code>
        {
          '$ pwd\n/home/weaver/code/mysh\n$ cd /tmp\n$ pwd\n/tmp\n$ cd /nope\ncd: /nope: No such file or directory\n$ cd\n$ type cd\ncd is a shell builtin'
        }
      </Code>
      <P text="Then leave your shell and type `pwd` in your normal one. It never moved. Your shell was only its child." />
      <h3>{"If it doesn't"}</h3>
      <Terms
        rows={[
          ['cd ~ says no such file', 'The `~` reached the kernel. Swap it first.'],
          [
            'cd ~/rust goes to /rust',
            'The rest still starts with a slash. `join` with an absolute path throws away the left side. Strip `"~/"`, not `"~"`.',
          ],
          ['type cd says not found', 'Your list of builtins lives in one more place.'],
        ]}
      />
    </Section>
    <Quiz
      question="`strip_prefix` gives you a view into the typed text. Your function returns `home.join(rest)`. Is that safe after the typed text is gone?"
      options={[
        {
          text: 'No, the path still points into the typed text.',
          why: '`join` copied both parts into a new buffer. Look at its return type.',
        },
        {
          text: 'Yes. `join` built a new path that owns its text.',
          correct: true,
          why: 'The view was only used for reading. The result is a `PathBuf`, which owns everything in it. Views in, owned value out: you will use this pattern all the time.',
        },
        {
          text: 'Only if you call `clone()`.',
          why: 'There is already a fresh copy. Another one is wasted work.',
        },
      ]}
    />
  </>
);

export const whereYouAre: Lesson = {
  slug: '05-where-you-are',
  title: 'Where you are',
  summary: 'pwd and cd, and why cd cannot be a program.',
  rust: 'PathBuf, error handling',
  stages: [
    'The pwd builtin',
    'The cd builtin: Absolute paths',
    'The cd builtin: Relative paths',
    'The cd builtin: Home directory',
  ],
  Body,
};
