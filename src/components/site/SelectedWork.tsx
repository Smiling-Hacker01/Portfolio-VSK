import { Link } from 'react-router';
import { work } from '../../content/work';

/** Each project is a stop for the camera; its model stands beside the text. */
export function SelectedWork() {
  return (
    <section id="work">
      <h2 className="sr-only">Selected work</h2>
      {work.map((project) => (
        <article
          key={project.id}
          id={project.id}
          data-stop
          className="page flex min-h-[125svh] flex-col justify-end pb-6 lg:min-h-[130svh] lg:justify-center lg:pb-0"
        >
          <div className="rounded-3xl bg-ground/92 p-5 max-lg:-mx-2 lg:max-w-[44%] lg:bg-transparent lg:p-0">
            <p className={`font-medium ${project.color}`}>{project.label}</p>
            <h3 className="mt-3 text-title lg:mt-4">{project.headline}</h3>
            <p className="mt-4 max-w-[52ch] text-ink-soft lg:mt-6">{project.text}</p>
            <ul className="mt-4 max-w-[34rem] lg:mt-6">
              {project.points.map((point) => (
                <li key={point} className="flex gap-3 border-t border-line py-2 lg:py-2.5">
                  <span aria-hidden className={`mt-[0.55em] size-2 shrink-0 rounded-full bg-current ${project.color}`} />
                  {point}
                </li>
              ))}
            </ul>
            <Link to={project.action.to} className={`button mt-5 text-ground hover:bg-ink lg:mt-7 ${project.action.style}`}>
              {project.action.label}
            </Link>
          </div>
        </article>
      ))}
    </section>
  );
}

const sites = [
  {
    name: 'EdSecure Hub',
    text: 'Helps people spot online fraud and report it. I worked on login, complaint reporting and the guides.',
    links: [
      { label: 'Open EdSecure Hub', href: 'https://ed-secure-hub.vercel.app/' },
      { label: 'EdSecure Hub source', href: 'https://github.com/Smiling-Hacker01/Ed-Secure-Hub' },
    ],
  },
  {
    name: 'Health Sewa',
    text: 'Connects blood donors with people who need them, and finds nearby hospitals. I built the backend.',
    links: [
      { label: 'Open Health Sewa', href: 'https://healthsewa1.netlify.app/userregister/signup' },
      { label: 'Health Sewa source', href: 'https://github.com/Smiling-Hacker01/Health-Sewa-Backend' },
    ],
  },
];

/** One stop for both sites; the model shows their homepages. */
export function LiveSites() {
  return (
    <section
      id="live"
      data-stop
      className="page flex min-h-[125svh] flex-col justify-end pb-6 lg:min-h-[130svh] lg:justify-center lg:pb-0"
    >
      <div className="rounded-3xl bg-ground/92 p-5 max-lg:-mx-2 lg:max-w-[44%] lg:bg-transparent lg:p-0">
        <h2 className="text-title">Live sites you can open now</h2>
        {sites.map((site) => (
          <article key={site.name} className="mt-5 border-t border-line pt-4 lg:mt-8 lg:pt-6">
            <h3 className="text-heading">{site.name}</h3>
            <p className="mt-2 max-w-[50ch] text-ink-soft">{site.text}</p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {site.links.map((link, index) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={`button ${index ? 'border border-line-strong hover:border-ink' : 'bg-ink text-ground hover:bg-yellow'}`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
