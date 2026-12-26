type Profile = {
  name: string;
  statement: string;
  now: string;
  focus: string;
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
  // The hard space keeps the second “I” with its sentence.
  statement: 'I build software. I\u00a0bring ideas to life.',
  now: 'I’m Vishal, a software engineer building products across web, app, backend and AI, from architecture to deployment.',
  focus: 'Software Engineering · AI · Product Building',
  description:
    'Vishal Singh Kushwaha is a software engineer building products across web, app, backend and AI, from a multi-tenant billing platform to an AI voice assistant.',
  location: 'Ghaziabad, India',
  email: 'kushwahavishal311@gmail.com',
  github: 'https://github.com/Smiling-Hacker01',
  linkedin: 'https://www.linkedin.com/in/sdevsk',
  // Replace with a PDF in /public once the updated resume is ready.
  resume:
    'https://docs.google.com/document/d/19TB8EYGjiuGIbXO6sk_BV57ZDXB30pNb/edit?usp=sharing&ouid=113691555438746256913&rtpof=true&sd=true',
};
