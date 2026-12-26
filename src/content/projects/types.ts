export type Project = {
  slug: string;
  /** What it does for the person using it, not the product name. */
  headline: string;
  name: string;
  summary: string;
  role: string;
  period: string;
  status: 'Live' | 'In development' | 'Android build available';
  /** Only approved projects are built. Employer work needs the employer's agreement first. */
  approvedToPublish: boolean;
  technologies: string[];
  /** The first link is the main action. */
  links: { label: string; href: string }[];
  /** A short promotional film, shown instead of the architecture diagram. */
  film?: { src: string; poster: string };
  screens?: { src: string; title: string; text: string }[];
  features?: { title: string; text: string }[];
  pointsTitle: string;
  points: { title: string; text: string }[];
  limits: string;
};
