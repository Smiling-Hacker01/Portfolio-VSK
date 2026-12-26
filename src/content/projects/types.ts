export type Project = {
  slug: string;
  /** The problem or behaviour in plain words, not the product name. */
  headline: string;
  name: string;
  summary: string;
  role: string;
  period: string;
  status: 'Live' | 'In development' | 'Not deployed';
  /** Only approved projects are built. Employer work needs the employer's agreement first. */
  approvedToPublish: boolean;
  technologies: string[];
  links: { label: string; href: string }[];
  points: { title: string; text: string }[];
  limits: string;
};
