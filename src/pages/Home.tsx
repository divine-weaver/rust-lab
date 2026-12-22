import { ItemList } from '../components/ItemList';
import { Facts, Flow } from '../components/Tables';
import { P, Section } from '../components/Text';
import { projects } from '../labs';
import { pathTo } from '../lib/route';

export const Home = () => (
  <main>
    <title>Rust lab</title>
    <h1>Rust lab</h1>
    <P text="Nine projects, in order. Each one gives you a tool you wrote yourself, and one new piece of Rust that the next one needs." />
    <ItemList
      items={projects.map((project) => ({
        title: project.name,
        summary: project.blurb,
        note: project.status,
        active: project.active,
        href: pathTo(project.slug),
      }))}
    />
    <Section title="Why this order">
      <Flow
        items={[
          ['Shell', 'Processes, files, pipes. Who owns what.'],
          ['uutils and Git', "Other people's code, exact formats, hashing."],
          ['Clipboard and HTTP', 'Programs that keep running and serve others.'],
          ['Blockchain', 'All of it at once, and you attack it.'],
        ]}
      />
      <P text="The meeting-notes tool comes after that because it adds audio, threads and C code. `gitstatusd` waits until you can write Rust with few hints." />
    </Section>
    <Section title="How a lesson works">
      <Facts
        rows={[
          [
            'Play first',
            'A simulator shows what the program does, step by step. Guess before you click.',
          ],
          ['Then the words', 'Plain sentences for the whole job, before any Rust.'],
          [
            'Then you write it',
            "Each step has a Nudge, a Hint and a Shape. Shape shows the idea on a different problem. The full answer isn't in the page.",
          ],
          [
            'Then you prove it',
            'Commands to run, the output to expect, and one question about the idea.',
          ],
        ]}
      />
    </Section>
  </main>
);
