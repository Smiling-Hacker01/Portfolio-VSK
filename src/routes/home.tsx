import { Link } from 'react-router';
import { experience } from '../content/experience';
import { profile } from '../content/profile';
import { projectPath, publishedProjects } from '../content/projects';
import { absoluteUrl, pageMeta } from '../lib/site';

export function meta() {
  return [
    ...pageMeta({
      title: `${profile.name}, software engineer`,
      description: profile.description,
      path: '/',
    }),
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        mainEntity: {
          '@type': 'Person',
          name: profile.name,
          url: absoluteUrl('/'),
          jobTitle: experience[0].title,
          worksFor: { '@type': 'Organization', name: experience[0].company },
          sameAs: [profile.github, profile.linkedin],
        },
      },
    },
  ];
}

export default function Home() {
  return (
    <div className="page">
      <section className="pt-12 md:pt-24">
        <h1 tabIndex={-1} className="max-w-[18ch] text-display">
          {profile.statement}
        </h1>
        <p className="mt-6 max-w-[42ch] text-lead text-ink-soft">{profile.now}</p>
        <p className="mt-8">
          <Link
            to="/#work"
            className="inline-flex min-h-12 items-center rounded-control bg-blue px-6 font-semibold text-paper hover:bg-ink"
          >
            See the work
          </Link>
        </p>
      </section>

      <section id="work" className="pt-24 md:pt-36">
        <h2 className="text-title">Selected work</h2>
        <ul className="mt-8 md:mt-12">
          {publishedProjects.map((project) => (
            <li key={project.slug} className="border-t border-line-strong pt-6 md:grid md:grid-cols-12 md:gap-8">
              <div className="md:col-span-7">
                <h3 className="text-title">
                  <Link to={projectPath(project)} className="hover:text-blue">
                    {project.headline}
                  </Link>
                </h3>
                <p className="mt-4 max-w-[60ch]">{project.summary}</p>
              </div>
              <p className="mt-4 text-small text-ink-soft md:col-span-4 md:col-start-9 md:mt-2">
                {project.name}. {project.status}.<br />
                {project.period}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="experience" className="pt-24 md:pt-36">
        <h2 className="text-title">Experience</h2>
        <ol className="mt-8 md:mt-12">
          {experience.map((role) => (
            <li key={role.company} className="border-t border-line py-6 md:grid md:grid-cols-12 md:gap-8">
              <p className="text-small text-ink-soft tabular-nums md:col-span-3 md:mt-1">
                <time dateTime={role.start.iso}>{role.start.label}</time> to{' '}
                {role.end ? <time dateTime={role.end.iso}>{role.end.label}</time> : 'present'}
                <br />
                {role.place}
              </p>
              <div className="mt-3 md:col-span-7 md:mt-0">
                <h3 className="text-heading">
                  {role.title}, {role.company}
                </h3>
                <p className="mt-2 max-w-[60ch]">{role.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
