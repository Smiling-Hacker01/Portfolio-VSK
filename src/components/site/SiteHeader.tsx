import { useRef } from 'react';
import { Link } from 'react-router';
import { profile } from '../../content/profile';

const links = [
  { label: 'Work', to: '/#work' },
  { label: 'Experience', to: '/#experience' },
  { label: 'Contact', to: '/#contact' },
];

export function SiteHeader() {
  const menu = useRef<HTMLDivElement>(null);

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper">
      <div className="page flex min-h-16 items-center justify-between gap-4">
        <Link to="/" className="flex min-h-11 items-center font-semibold hover:text-blue">
          {profile.name}
        </Link>

        <nav aria-label="Main" className="flex items-center gap-2 text-small sm:gap-6">
          <ul className="hidden gap-6 md:flex">
            {links.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="flex min-h-11 items-center hover:text-blue">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <a href={profile.resume} className="link flex min-h-11 items-center px-1">
            Resume
          </a>

          {/* A native popover: opens without JavaScript and closes with Escape. */}
          <button
            type="button"
            popoverTarget="site-menu"
            className="flex min-h-11 cursor-pointer items-center px-2 font-semibold hover:text-blue md:hidden"
          >
            Menu
          </button>
          <div
            ref={menu}
            id="site-menu"
            popover="auto"
            className="fixed inset-x-0 top-16 bottom-auto m-0 w-full max-w-none border-b border-line-strong bg-paper text-ink md:hidden"
          >
            <ul className="page py-4">
              {links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={() => menu.current?.hidePopover()}
                    className="flex min-h-14 items-center text-heading hover:text-blue"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </header>
  );
}
