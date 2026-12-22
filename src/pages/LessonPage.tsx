import { P, Section } from '../components/Text';
import { projects } from '../labs';
import { pathTo } from '../lib/route';
import type { Lesson, Project } from '../lib/types';
import { settings } from '../settings';
import { Crumb, Foot } from './Navigation';

interface LessonPageProps {
  project: Project;
  lessons: Lesson[];
  lesson: Lesson;
}

export function LessonPage({ project, lessons, lesson }: LessonPageProps) {
  const { Body } = lesson;
  const at = lessons.indexOf(lesson);
  const before = lessons[at - 1];
  const after = lessons[at + 1];
  const nextProject = projects[projects.indexOf(project) + 1];
  const nextLink = after
    ? { label: `Next: ${after.title}`, href: pathTo(project.slug, after.slug) }
    : nextProject && {
        label: `Next project: ${nextProject.name}`,
        href: pathTo(nextProject.slug),
      };
  return (
    <main>
      <title>{`${project.name} ${at + 1}: ${lesson.title}`}</title>
      <Crumb
        links={[{ label: project.name, href: pathTo(project.slug) }]}
        here={`lesson ${at + 1} of ${lessons.length}`}
      />
      <h1>{lesson.title}</h1>
      <Body />
      {settings.stages && lesson.stages && (
        <Section title="CodeCrafters stages this covers">
          <P text={`${lesson.stages.join(', ')}.`} />
          <P note text="Only a checklist. You don't need their grader." />
        </Section>
      )}
      <Foot
        back={
          before
            ? { label: `Back: ${before.title}`, href: pathTo(project.slug, before.slug) }
            : { label: `${project.name} roadmap`, href: pathTo(project.slug) }
        }
        next={nextLink}
      />
    </main>
  );
}
