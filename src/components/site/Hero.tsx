import { Link } from 'react-router';
import { profile } from '../../content/profile';

export function Hero() {
  return (
    <section
      id="top"
      data-stop
      className="page flex min-h-[calc(100svh-4rem)] flex-col justify-end pb-8 lg:justify-center lg:pb-[8vh]"
    >
      <div className="lg:max-w-[49%]">
        <h1 tabIndex={-1} className="text-display lg:text-[clamp(3rem,4.5vw,4.75rem)]">
          {profile.statement}
        </h1>
        <p className="mt-5 max-w-[46ch] text-lead text-ink-soft lg:mt-7">{profile.now}</p>
        <p className="mt-3 font-medium lg:mt-4">{profile.focus}</p>
        <div className="mt-6 flex flex-wrap gap-3 lg:mt-9">
          <Link to="/#contact" className="button bg-yellow text-ground hover:bg-ink">
            Work with me
          </Link>
          <Link to="/#work" className="button border border-line-strong bg-ground hover:border-ink">
            See the work
          </Link>
        </div>
      </div>
    </section>
  );
}
