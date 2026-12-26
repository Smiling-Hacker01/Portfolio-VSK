import { raghvi } from './raghvi';
import { secretSpace } from './secret-space';
import type { Project } from './types';

/** Display order. */
const projects: Project[] = [raghvi, secretSpace];

export const publishedProjects = projects.filter((project) => project.approvedToPublish);

export function projectPath(project: Project) {
  return `/work/${project.slug}`;
}

export function projectAt(pathname: string) {
  const path = pathname.replace(/\/$/, '');
  const project = publishedProjects.find((candidate) => projectPath(candidate) === path);
  if (!project) throw new Error(`No published project at ${pathname}`);
  return project;
}
