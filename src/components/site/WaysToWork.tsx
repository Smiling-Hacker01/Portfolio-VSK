import { experience } from '../../content/experience';
import { profile } from '../../content/profile';
import { services } from '../../content/services';

const facts = [
  ['Currently', `Software Engineer at ${experience[0].company}`],
  ['Core technologies', 'TypeScript, Node.js, Python, PostgreSQL, React'],
  ['Also works with', 'FastAPI, React Native, Kotlin, AI/LLM integrations'],
  ['Independent products', 'Raghvi and The Secret Space'],
  ['Work experience', 'Onsite and remote'],
  ['Based in', profile.location],
];

/** One section for each reader: someone with a project, and someone with a role to fill. */
export function WaysToWork() {
  return (
    <div className="page grid gap-4 pt-10 pb-20 lg:grid-cols-12 lg:pb-32">
      <section className="panel bg-yellow p-6 py-10 text-ground sm:p-12 lg:col-span-7">
        <h2 className="text-title">Have an idea? Let’s build it.</h2>
        <ul className="mt-8 lg:mt-12">
          {services.map((service) => (
            <li key={service.title} className="border-t border-ground/30 py-5">
              <h3 className="text-heading">{service.title}</h3>
              <p className="mt-1 max-w-[56ch]">{service.text}</p>
            </li>
          ))}
        </ul>
        <a
          href={`mailto:${profile.email}?subject=${encodeURIComponent('A project for you')}`}
          className="button mt-6 bg-ground text-ink hover:bg-raised"
        >
          Tell me about your project
        </a>
      </section>

      <section className="panel flex flex-col p-6 py-10 sm:p-12 lg:col-span-5">
        <h2 className="text-title">You have a role to fill.</h2>
        <p className="mt-6 text-ink-soft">
          I bring ideas to life, work across the stack, and take ownership of engineering problems from concept to
          production.
        </p>
        <dl className="mt-8">
          {facts.map(([term, value]) => (
            <div key={term} className="border-t border-line py-4">
              <dt className="text-small text-ink-soft">{term}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex flex-wrap gap-3 pt-6">
          <a href={profile.resume} className="button bg-ink text-ground hover:bg-yellow">
            Read my resume
          </a>
          <a
            href={`mailto:${profile.email}?subject=${encodeURIComponent('A role for you')}`}
            className="button border border-line-strong hover:border-ink"
          >
            Discuss a role
          </a>
        </div>
      </section>
    </div>
  );
}
