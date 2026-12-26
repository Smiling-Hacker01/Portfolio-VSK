import { emails } from '../../content/emails';
import { profile } from '../../content/profile';
import { EmailLink } from './EmailLink';

const links = [
  { label: 'LinkedIn', href: profile.linkedin },
  { label: 'GitHub', href: profile.github },
  { label: 'Resume', href: profile.resume },
];

export function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-line">
      <div className="page py-16 lg:py-28">
        <h2 className="max-w-[11em] text-display">Tell me what you need built</h2>
        {profile.email && (
          <div className="mt-10">
            <EmailLink
              email={emails.hello}
              className="link inline-flex min-h-12 items-center text-heading wrap-anywhere sm:text-title"
            >
              {profile.email}
            </EmailLink>
          </div>
        )}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 lg:mt-20">
          <ul className="flex flex-wrap gap-x-8">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="link flex min-h-11 items-center">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <p>{profile.location}</p>
        </div>
      </div>
    </footer>
  );
}
