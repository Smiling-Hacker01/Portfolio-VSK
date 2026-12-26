import { profile } from '../../content/profile';

/** The last stop in the 3D world, beside the figure of me. */
export function About() {
  return (
    <section
      id="about"
      data-stop
      className="page flex min-h-[125svh] flex-col justify-end pb-6 lg:min-h-[130svh] lg:justify-center lg:pb-0"
    >
      <div className="rounded-3xl bg-ground/92 p-5 max-lg:-mx-2 lg:max-w-[44%] lg:bg-transparent lg:p-0">
        <h2 className="text-title">I’m {profile.name}</h2>
        <p className="mt-4 text-lead lg:mt-6">
          Most of my work is deciding how a system should behave before it has to: when traffic grows, when a payment
          arrives twice, when a service it depends on goes quiet.
        </p>
        <p className="mt-4 max-w-[52ch] text-ink-soft">
          By day I design and build software at Matchbest Software. The rest of the time I build my own products, where
          I am also the designer, the app developer and the first user.
        </p>
        <a href="#contact" className="button mt-6 bg-yellow text-ground hover:bg-ink">
          Talk to me
        </a>
      </div>
    </section>
  );
}
