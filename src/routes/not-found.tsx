import { Link } from 'react-router';
import { profile } from '../content/profile';

export function meta() {
  return [{ title: `Page not found, ${profile.name}` }, { name: 'robots', content: 'noindex' }];
}

export default function NotFound() {
  return (
    <div className="page py-16 lg:py-28">
      <h1 tabIndex={-1} className="text-display">
        This page does not exist
      </h1>
      <p className="mt-6 text-lead text-ink-soft">The address may be mistyped, or the page may have moved.</p>
      <p className="mt-8">
        <Link to="/" className="link inline-flex min-h-11 items-center">
          Go to the home page
        </Link>
      </p>
    </div>
  );
}
