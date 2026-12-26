export type Role = {
  title: string;
  company: string;
  start: { iso: string; label: string };
  end?: { iso: string; label: string };
  place: string;
  summary: string;
};

export const experience: Role[] = [
  {
    title: 'Software Developer',
    company: 'Matchbest Software',
    start: { iso: '2025-12', label: 'Dec 2025' },
    place: 'Onsite',
    summary: 'Billing, payments, a multi-tenant streaming platform, event processing, content moderation and high-traffic data paths.',
  },
  {
    title: 'Full Stack Developer Intern',
    company: 'Cognifyz Technologies',
    start: { iso: '2025-07', label: 'Jul 2025' },
    end: { iso: '2025-12', label: 'Dec 2025' },
    place: 'Remote',
    summary: 'Backend services for a healthcare platform and complaint workflows for a cybersecurity platform.',
  },
];
