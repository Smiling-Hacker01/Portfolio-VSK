import { useLocation, type MetaArgs } from 'react-router';
import { Architecture } from '../components/site/Architecture';
import { EmailLink } from '../components/site/EmailLink';
import { profile } from '../content/profile';
import { projectAt, projectPath } from '../content/projects';
import type { ProjectLink } from '../content/projects/types';
import { pageMeta } from '../lib/site';

export function meta({ location }: MetaArgs) {
  const project = projectAt(location.pathname);
  return pageMeta({
    title: `${project.headline.replaceAll('\u00a0', ' ')}, ${profile.name}`,
    description: project.summary,
    path: projectPath(project),
  });
}

function ProjectButton({ link, className }: { link: ProjectLink; className: string }) {
  return 'email' in link ? (
    <EmailLink email={link.email} className={className}>
      {link.label}
    </EmailLink>
  ) : (
    <a href={link.href} className={className}>
      {link.label}
    </a>
  );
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
    <article>
      <header className="border-b border-line">
        <div className="page pt-8 pb-14 lg:pt-16 lg:pb-20">
          <h1 tabIndex={-1} className="max-w-[12em] text-display">
            {project.headline}
          </h1>
          <p className="mt-6 max-w-[58ch] text-lead text-ink-soft lg:mt-10">{project.summary}</p>
          <ProjectButton link={project.links[0]} className="button mt-8 bg-ink text-ground hover:bg-yellow" />
          <div className="mt-14">
            {project.film ? (
              <video
                src={project.film.src}
                poster={project.film.poster}
                width={848}
                height={478}
                controls
                playsInline
                preload="none"
                aria-label={`Promotional film for ${project.name}, without spoken words`}
                className="h-auto w-full rounded-3xl bg-panel"
              />
            ) : (
              <Architecture />
            )}
          </div>
        </div>
      </header>

      {project.screens && (
        <section aria-label="Inside the app" className="page grid grid-cols-2 gap-x-4 gap-y-12 pt-16 lg:grid-cols-4 lg:gap-x-8 lg:pt-28">
          {project.screens.map((screen, index) => (
            <figure key={screen.title} className={index % 2 ? 'lg:mt-16' : ''}>
              <img
                src={screen.src}
                alt={`${screen.title} screen in ${project.name}`}
                width={540}
                height={1176}
                loading="lazy"
                className="h-auto w-full rounded-3xl border border-line lg:rounded-[2rem]"
              />
              <figcaption className="mt-5">
                <h2 className="text-heading">{screen.title}</h2>
                <p className="mt-1 text-ink-soft">{screen.text}</p>
              </figcaption>
            </figure>
          ))}
        </section>
      )}

      {project.features && (
        <section aria-label="What it does" className="page grid gap-4 pt-16 sm:grid-cols-2 lg:grid-cols-3 lg:pt-28">
          {project.features.map((feature) => (
            <div key={feature.title} className="panel p-6 sm:p-8">
              <h2 className="text-heading text-lilac">{feature.title}</h2>
              <p className="mt-3">{feature.text}</p>
            </div>
          ))}
        </section>
      )}

      <div className="page py-16 lg:grid lg:grid-cols-12 lg:gap-8 lg:py-28">
        <div className="lg:col-span-7">
          <h2 className="text-title">{project.pointsTitle}</h2>
          {project.points.map((point) => (
            <section key={point.title} className="mt-10 max-w-[60ch]">
              <h3 className="text-heading">{point.title}</h3>
              <p className="mt-2 text-lead text-ink-soft">{point.text}</p>
            </section>
          ))}
          <section className="mt-10 max-w-[60ch]">
            <h3 className="text-heading">Where it stands today</h3>
            <p className="mt-2 text-lead text-ink-soft">{project.limits}</p>
          </section>
        </div>
        <div className="mt-14 lg:col-span-4 lg:col-start-9 lg:mt-2">
          <dl>
            {facts.map(([term, value]) => (
              <div key={term} className="grid grid-cols-[6.5rem_1fr] gap-4 border-t border-line py-3">
                <dt className="text-ink-soft">{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <ul className="flex flex-wrap gap-3 border-t border-line pt-6">
            {project.links.map((link) => (
              <li key={link.label}>
                <ProjectButton link={link} className="button border border-line-strong hover:border-ink" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
