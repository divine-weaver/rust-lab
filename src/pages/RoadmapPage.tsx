import { ItemList } from '../components/ItemList';
import { Facts, Flow } from '../components/Tables';
import { P, Section } from '../components/Text';
import { projects } from '../labs';
import { pathTo } from '../lib/route';
import type { Project } from '../lib/types';
import { Crumb, Foot } from './Navigation';

function lessonItems({ slug, lessons, roadmap }: Project) {
  if (!lessons) {
    return (roadmap.planned ?? []).map(({ title, summary, rust }) => ({
      title,
      summary,
      note: rust,
    }));
  }
  return lessons.map((lesson) => ({
    title: lesson.title,
    summary: lesson.summary,
    note: lesson.rust,
    href: pathTo(slug, lesson.slug),
    active: true,
  }));
}

export function RoadmapPage({ project }: { project: Project }) {
  const { roadmap } = project;
  const at = projects.indexOf(project);
  const before = projects[at - 1];
  const after = projects[at + 1];
  return (
    <main>
      <title>{`${project.name} roadmap`}</title>
      <Crumb links={[]} here={project.name} />
      <h1>{project.name}</h1>
      <P text={roadmap.intro} />
      <Section title="The map">
        <Flow items={roadmap.map} />
      </Section>
      <Section title="What matters most">
        <P text={roadmap.focus} />
      </Section>
      <Section title="The lessons, start to finish">
        <ItemList items={lessonItems(project)} />
      </Section>
      {roadmap.extra?.map(({ title, body }) => (
        <Section key={title} title={title}>
          {body}
        </Section>
      ))}
      <Section title="You are done when">
        <Facts rows={roadmap.done} />
      </Section>
      <Section title="Not in this lab">
        <P text={roadmap.out} />
      </Section>
      {roadmap.open && (
        <Section title="Still open">
          <Facts rows={roadmap.open} />
        </Section>
      )}
      <Section title="First experiment">
        <P text={roadmap.first} />
      </Section>
      <Foot
        back={before && { label: `Before: ${before.name}`, href: pathTo(before.slug) }}
        next={after && { label: `After: ${after.name}`, href: pathTo(after.slug) }}
      />
    </main>
  );
}
