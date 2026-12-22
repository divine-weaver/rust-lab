import { useEffect } from 'react';

import { projects } from './labs';
import { pathTo, useRoute } from './lib/route';
import { Home } from './pages/Home';
import { LessonPage } from './pages/LessonPage';
import { RoadmapPage } from './pages/RoadmapPage';

const NotFound = () => (
  <main>
    <title>Not found</title>
    <h1>There is no page here</h1>
    <p>
      <a href={pathTo()}>Back to the Rust lab</a>
    </p>
  </main>
);

function Page({ route }: { route: string[] }) {
  const [projectSlug, lessonSlug, ...rest] = route;
  if (projectSlug === undefined) return <Home />;
  const project = projects.find((item) => item.slug === projectSlug);
  if (!project || rest.length > 0) return <NotFound />;
  if (lessonSlug === undefined) return <RoadmapPage project={project} />;
  const lesson = project.lessons?.find((item) => item.slug === lessonSlug);
  if (!project.lessons || !lesson) return <NotFound />;
  return <LessonPage project={project} lessons={project.lessons} lesson={lesson} />;
}

export function App() {
  const route = useRoute();
  const path = route.join('/');
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);
  return <Page key={path} route={route} />;
}
