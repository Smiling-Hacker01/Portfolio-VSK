import type { Project } from './types';

// Checked against Smiling-Hacker01/Raghvi-V2, main branch, 23 December 2026.
export const raghvi: Project = {
  slug: 'raghvi',
  headline: 'An assistant that asks before it acts',
  name: 'Raghvi',
  summary:
    'Raghvi is a voice-first assistant for Android that understands Hindi, English and Hinglish. It handles alarms, mail, calendar, meetings and WhatsApp drafts, and any change runs only after you confirm it.',
  role: 'Design, backend and Android app',
  period: 'June 2026 to present',
  status: 'In development',
  approvedToPublish: true,
  technologies: ['Python', 'FastAPI', 'PostgreSQL', 'pgvector', 'Gemini', 'Kotlin', 'Jetpack Compose', 'Docker'],
  links: [{ label: 'Source on GitHub', href: 'https://github.com/Smiling-Hacker01/Raghvi-V2' }],
  points: [
    {
      title: 'Understand first, then act',
      text: 'A structured model call turns each request into one typed action. Code checks the result, and tested services carry it out. The model never touches mail, calendar or the phone directly.',
    },
    {
      title: 'Ask when something is unclear',
      text: 'An alarm without morning or evening is a question, not a guess. A WhatsApp draft has to be the words the user actually said.',
    },
    {
      title: 'Keep working when a provider fails',
      text: 'If the model is unavailable, pattern parsers produce the same kind of result. If one reply provider fails, the next one is tried.',
    },
  ],
  limits:
    'Raghvi is for Android only and is still being tested. Always-on wake word detection is in progress. The source is public to read, under a proprietary license.',
};
