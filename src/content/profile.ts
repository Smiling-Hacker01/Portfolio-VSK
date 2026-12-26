type Profile = {
  name: string;
  statement: string;
  now: string;
  description: string;
  location: string;
  /** Public contact address. The contact section shows it once it is set. */
  email?: string;
  github: string;
  linkedin: string;
  resume: string;
};

export const profile: Profile = {
  name: 'Vishal Singh Kushwaha',
  statement: 'I build backends that hold up when requests collide, jobs finish late and providers go down.',
  now: 'Software Developer at Matchbest Software. Outside work I am building Raghvi, a voice assistant for Android.',
  description:
    'Vishal Singh Kushwaha is a software engineer working on backend and AI systems with TypeScript, Python and PostgreSQL.',
  location: 'Ghaziabad, India',
  email: 'kushwahavishal311@gmail.com',
  github: 'https://github.com/Smiling-Hacker01',
  linkedin: 'https://www.linkedin.com/in/sdevsk',
  // Replace with a PDF in /public once the updated resume is ready.
  resume:
    'https://docs.google.com/document/d/19TB8EYGjiuGIbXO6sk_BV57ZDXB30pNb/edit?usp=sharing&ouid=113691555438746256913&rtpof=true&sd=true',
};
