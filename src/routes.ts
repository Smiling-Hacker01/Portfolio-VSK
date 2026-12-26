import { index, route, type RouteConfig } from '@react-router/dev/routes';
import { publishedProjects, projectPath } from './content/projects';

export default [
  index('routes/home.tsx'),
  // One explicit route per project, so an unknown /work/... address is a real 404.
  ...publishedProjects.map((project) =>
    route(projectPath(project), 'routes/case-study.tsx', { id: `work-${project.slug}` }),
  ),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig;
