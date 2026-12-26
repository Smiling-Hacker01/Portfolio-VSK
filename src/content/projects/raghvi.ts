import { profile } from '../profile';
import type { Project } from './types';

// Checked against Smiling-Hacker01/Raghvi-V2, main branch, 26 December 2026.
export const raghvi: Project = {
  slug: 'raghvi',
  // The hard spaces keep each short sentence on one line.
  headline: 'Your\u00a0voice. Your\u00a0assistant. Your\u00a0world.',
  name: 'Raghvi',
  summary:
    'Meet Raghvi. An AI-powered personal assistant for Android, designed to understand you, remember what matters, and help you manage everyday life through natural conversations in Hindi, English, and Hinglish.',
  role: 'Product, backend and Android app',
  period: 'June 2026 to present',
  status: 'In development',
  approvedToPublish: true,
  technologies: ['Python', 'FastAPI', 'PostgreSQL', 'pgvector', 'LLM APIs', 'Kotlin', 'Jetpack Compose', 'Docker'],
  links: [
    { label: 'Ask to try Raghvi', href: `mailto:${profile.email}?subject=${encodeURIComponent('I would like to try Raghvi')}` },
    { label: 'Source on GitHub', href: 'https://github.com/Smiling-Hacker01/Raghvi-V2' },
  ],
  features: [
    {
      title: 'Context-aware AI conversations',
      text: 'Understands conversations and uses relevant context instead of treating every interaction as a new one.',
    },
    {
      title: 'Personal scheduling',
      text: 'Designed to help organize meetings, calendar events and reminders. “Kal shaam 4 baje Rahul ke saath meeting rakh do” creates the event, the Google Meet link and the invite, once you confirm.',
    },
    {
      title: 'Communication assistance',
      text: 'Helps manage email conversations and prepare messages for WhatsApp. Raghvi finds the contact, writes your words and leaves the last tap to you.',
    },
    {
      title: 'Natural voice interaction',
      text: 'Built for natural voice experiences across Hindi, English and Hinglish. Numbers, times and dates are said the way people say them.',
    },
    {
      title: 'Your whole day',
      text: 'A morning briefing, your tasks and your reminders in one view, with a push notification when something is due.',
    },
    {
      title: 'Memory',
      text: 'It remembers what you tell it and recalls it by meaning. Sensitive facts are kept only if you say yes.',
    },
  ],
  pointsTitle: 'How I built it',
  points: [
    {
      title: 'Understand first, then act',
      text: 'A structured model call turns each request into one typed action. Code checks the result, and tested services carry it out. The model never touches mail, calendar or the phone directly.',
    },
    {
      title: 'Ask when something is unclear',
      text: 'A meeting at “6 baje” without morning or evening is a question, not a guess. A WhatsApp draft has to be the words the user actually said.',
    },
    {
      title: 'Keep working when a provider fails',
      text: 'If the model is unavailable, pattern parsers produce the same kind of result. If one reply provider fails, the next one is tried.',
    },
  ],
  limits:
    'Raghvi is for Android only and is still being tested. Always-on wake word detection is in progress. The source is public to read, under a proprietary license.',
};
