import coupons from '../../assets/work/secret-coupons.webp';
import diary from '../../assets/work/secret-diary.webp';
import film from '../../assets/work/secret-space-film.mp4';
import poster from '../../assets/work/secret-space-film.webp';
import lovebot from '../../assets/work/secret-lovebot.webp';
import vault from '../../assets/work/secret-vault.webp';
import type { Project } from './types';

// Checked against Smiling-Hacker01/Project-Divish and the app's screens, 26 December 2026.
export const secretSpace: Project = {
  slug: 'secret-space',
  headline: 'One private place for just the two of you',
  name: 'The Secret Space',
  summary:
    'Chat, diary, photos, moods and small promises, together in one app made for couples. Only you and your partner can be in it.',
  role: 'Product, mobile app and backend',
  period: 'March 2026 to present',
  status: 'Android build available',
  approvedToPublish: true,
  technologies: ['React Native', 'TypeScript', 'Node.js', 'PostgreSQL', 'Prisma', 'Redis', 'Socket.IO', 'Firebase'],
  links: [
    {
      label: 'Get the Android build',
      href: 'https://expo.dev/accounts/smiling-hacker/projects/secret-space-mobile/builds/1165def6-4e77-4ec0-9769-50998a39bc96',
    },
    { label: 'Source on GitHub', href: 'https://github.com/Smiling-Hacker01/Project-Divish' },
  ],
  film: { src: film, poster },
  screens: [
    { src: diary, title: 'Our Diary', text: 'Write down the day, add photos, and react to what the other one wrote.' },
    { src: coupons, title: 'Coupons', text: 'Gift a promise. Your partner redeems it, and you make it happen.' },
    { src: lovebot, title: 'Love Bot', text: 'Write your reasons once. The bot delivers one a day, or when it is least expected.' },
    { src: vault, title: 'Vault', text: 'Photos that open only with a fingerprint or face.' },
  ],
  pointsTitle: 'How I built it',
  points: [
    {
      title: 'Chat that only two phones can read',
      text: 'Messages are encrypted on the phone with AES-GCM, and the keys are wrapped with RSA for the two people in the chat. The server passes messages on without being able to read them.',
    },
    {
      title: 'It works when the network does not',
      text: 'Actions wait in a queue on the phone and are sent when the connection returns. Each one carries its own key, so a retry never does the same thing twice.',
    },
    {
      title: 'The right moment, every time',
      text: 'Scheduled jobs on the server deliver Love Bot messages and reminders as push notifications, even when the app is closed.',
    },
  ],
  limits:
    'The app is for Android today, as a direct build and not yet on the Play Store. Photos are protected by the vault lock and secure transfer, but only chat messages are end-to-end encrypted.',
};
