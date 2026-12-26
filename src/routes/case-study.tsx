import { useLocation, type MetaArgs } from 'react-router';
import { profile } from '../content/profile';
import { projectAt, projectPath } from '../content/projects';
import { pageMeta } from '../lib/site';

export function meta({ location }: MetaArgs) {
  const project = projectAt(location.pathname);
  return pageMeta({
    title: `${project.headline}, ${profile.name}`,
    description: project.summary,
    path: projectPath(project),
  });
}

export default function CaseStudy() {
  const project = projectAt(useLocation().pathname);
  const facts = [
    ['Project', project.name],
    ['My part', project.role],
    ['When', project.period],
    ['Status', project.status],
    ['Built with', project.technologies.join(', ')],
  ];

  return (
    <article className="page pt-12 md:pt-24">
      <h1 tabIndex={-1} className="max-w-[18ch] text-display">
        {project.headline}
      </h1>

      <div className="mt-8 md:mt-12 md:grid md:grid-cols-12 md:gap-8">
        <div className="md:col-span-7">
          <p className="max-w-[58ch] text-lead">{project.summary}</p>
          <ul className="mt-6 flex flex-wrap gap-x-8">
            {project.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="link flex min-h-11 items-center">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <dl className="mt-8 text-small md:col-span-4 md:col-start-9 md:mt-0">
          {facts.map(([term, value]) => (
            <div key={term} className="grid grid-cols-[6rem_1fr] gap-4 border-t border-line py-3">
              <dt className="text-ink-soft">{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="max-w-[65ch]">
        {project.points.map((point) => (
          <section key={point.title} className="mt-12 md:mt-16">
            <h2 className="text-heading">{point.title}</h2>
            <p className="mt-3">{point.text}</p>
          </section>
        ))}
        <section className="mt-12 md:mt-16">
          <h2 className="text-heading">What is not finished</h2>
          <p className="mt-3">{project.limits}</p>
        </section>
      </div>
    </article>
  );
}
