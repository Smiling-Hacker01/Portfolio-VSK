import { profile } from '../../content/profile';

const links = [
  ...(profile.email ? [{ label: profile.email, href: `mailto:${profile.email}` }] : []),
  { label: 'LinkedIn', href: profile.linkedin },
  { label: 'GitHub', href: profile.github },
  { label: 'Resume', href: profile.resume },
];

export function SiteFooter() {
  return (
    <footer id="contact" className="mt-24 border-t border-line bg-shade md:mt-36">
      <div className="page py-16 md:py-24">
        <h2 className="text-title">Contact</h2>
        <ul className="mt-6 flex flex-wrap gap-x-8 text-lead">
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.href} className="link flex min-h-11 items-center wrap-anywhere">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-small text-ink-soft">{profile.location}</p>
      </div>
    </footer>
  );
}
