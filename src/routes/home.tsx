import { Hero } from '../components/site/Hero';
import { LiveSites, SelectedWork } from '../components/site/SelectedWork';
import { About } from '../components/site/About';
import { WaysToWork } from '../components/site/WaysToWork';
import { World } from '../components/site/world/World';
import { capabilities } from '../content/capabilities';
import { education } from '../content/education';
import { experience } from '../content/experience';
import { profile } from '../content/profile';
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
    <>
      <World>
        <Hero />
        <SelectedWork />
        <LiveSites />
        <About />
      </World>

      <WaysToWork />

      <section id="experience">
        <div className="page py-16 lg:py-28">
          <h2 className="text-title">Experience</h2>
          <ol className="mt-10 lg:mt-14">
            {experience.map((role) => (
              <li key={role.company} className="border-t border-line-strong py-8 lg:grid lg:grid-cols-12 lg:gap-8">
                <h3 className="text-title lg:col-span-6">
                  {role.company}
                  <span className="block text-ink-soft">{role.title}</span>
                </h3>
                <p className="mt-3 max-w-[52ch] text-ink-soft lg:col-span-4 lg:mt-2">{role.summary}</p>
                <p className="mt-3 text-small text-ink-soft tabular-nums lg:col-span-2 lg:mt-3">
                  <time dateTime={role.start.iso}>{role.start.label}</time> to{' '}
                  {role.end ? <time dateTime={role.end.iso}>{role.end.label}</time> : 'present'}
                  <br />
                  {role.place}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section>
        <div className="page grid gap-x-8 gap-y-16 py-16 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-7">
            <h2 className="text-title">What I work with</h2>
            <dl className="mt-10">
              {capabilities.map(({ area, items }) => (
                <div key={area} className="border-t border-line py-4 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-4">
                  <dt className="font-semibold">{area}</dt>
                  <dd className="text-ink-soft">{items}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <h2 className="text-title">Education and awards</h2>
            <ul className="mt-10">
              {education.map(({ title, detail }) => (
                <li key={title} className="border-t border-line py-4">
                  <span className="block font-semibold">{title}</span>
                  <span className="text-ink-soft">{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
