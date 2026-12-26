export type Email = { subject: string; body: string };

/** Emails a visitor can send, started for them. They fill in the blanks. */
export const emails = {
  project: {
    subject: 'I have a project for you',
    body: `Hi Vishal,

I saw your portfolio and would like to talk about a project.

What I want to build or improve:

What exists today:

When I need it:

Thanks,
`,
  },
  role: {
    subject: 'I have a role to discuss',
    body: `Hi Vishal,

I saw your portfolio and would like to discuss a role.

Company:

Role:

Location, or remote:

Good times for a call:

Thanks,
`,
  },
  raghvi: {
    subject: 'I would like to try Raghvi',
    body: `Hi Vishal,

I would like to try Raghvi.

My phone and Android version:

What I would use it for:

Thanks,
`,
  },
  hello: {
    subject: 'Hello from your portfolio',
    body: `Hi Vishal,

`,
  },
} satisfies Record<string, Email>;
