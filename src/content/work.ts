type Work = {
  /** Also the id of the place in the 3D world. */
  id: 'raghvi' | 'secret-space' | 'telemedicine' | 'billing' | 'streaming' | 'feed';
  label: string;
  color: string;
  headline: string;
  text: string;
  /** What it does, for my own products; the design decisions, for systems I built at work. */
  points: string[];
  action: { label: string; to: string; style: string };
};

/** In the order the camera visits them: my own products first, then systems I designed at work. */
export const work: Work[] = [
  {
    id: 'raghvi',
    label: 'Raghvi, my own product',
    color: 'text-lilac',
    headline: 'Your\u00a0voice. Your\u00a0assistant. Your\u00a0world.',
    text: 'Meet Raghvi. An AI-powered personal assistant for Android, designed to understand you, remember what matters, and help you manage everyday life through natural conversations in Hindi, English, and Hinglish.',
    points: [
      'Context-aware conversations that remember what matters',
      'Personal scheduling for meetings, events and reminders',
      'Communication assistance for email and WhatsApp',
      'Natural voice interaction in Hindi, English and Hinglish',
    ],
    action: { label: 'Meet Raghvi', to: '/work/raghvi', style: 'bg-lilac' },
  },
  {
    id: 'secret-space',
    label: 'The Secret Space, my own product',
    color: 'text-rose',
    headline: 'One private place for just the two of you',
    text: 'Couples keep their life in five different apps. The Secret Space puts it in one that nobody else can join: your chat, your diary, your photos and your small promises.',
    points: [
      'A shared diary for the days worth keeping',
      'Coupons you gift each other, like “a whole evening, phones off”',
      'Love Bot sends your reasons, every day or as a surprise',
      'A photo vault behind your fingerprint, and end-to-end encrypted chat',
    ],
    action: { label: 'See the app', to: '/work/secret-space', style: 'bg-rose' },
  },
  {
    id: 'telemedicine',
    label: 'Divish Telemedicine, my own product',
    color: 'text-orange',
    headline: 'Healthcare, reimagined as a connected digital experience',
    text: 'One platform for patients, doctors and healthcare operations. I took it from concept to deployment: the design, frontend, backend and infrastructure.',
    points: [
      'Patient journey: find a doctor, book, consult, prescriptions',
      'Doctor workspace: availability, appointments and patients',
      'Operations: doctor verification, oversight and audit trails',
      'One ecosystem: role-based access, transactional workflows',
    ],
    action: { label: 'Open Divish Telemedicine', to: 'https://divish-telemedicine.vercel.app/', style: 'bg-orange' },
  },
  {
    id: 'billing',
    label: 'AVA SmartBill, at Matchbest Software',
    color: 'text-green',
    headline: 'One billing platform. Every business, securely separated.',
    text: 'I engineered the backend of a multi-tenant billing platform, building the systems behind subscription plans, pricing, payment processing and tax management.',
    points: [
      'Isolated data for each business, with tenant-aware access',
      'A single payment layer for Razorpay, Stripe and PayU',
      'Duplicate webhooks never create duplicate transactions',
      'Multi-currency pricing with GST, VAT and sales tax',
    ],
    action: { label: 'Visit gobill.ai', to: 'https://gobill.ai/landing', style: 'bg-green' },
  },
  {
    id: 'streaming',
    label: 'StreamPlay, at Matchbest Software',
    color: 'text-yellow',
    headline: 'A streaming platform made for many brands',
    text: 'StreamPlay carries films, series, live TV, micro dramas and reels. I work on both sides of it: the CMS where teams manage content, and the app where people watch.',
    points: [
      'Multi-tenant architecture across the CMS and the viewer app',
      'A transcoding pipeline that prepares videos in 720p, 480p and 360p',
      'Micro dramas and reels, from the CMS to the viewer’s phone',
      'Integrations with outside providers, such as xelta.ai',
    ],
    action: { label: 'Open StreamPlay', to: 'https://demo.streamplay.ai/', style: 'bg-yellow' },
  },
  {
    id: 'feed',
    label: 'Trace+, at Matchbest Software',
    color: 'text-sky',
    headline: 'A feed built to stay fast as people arrive',
    text: 'Trace+ is a music and culture app with more than 100,000 downloads on Google Play. I redesigned how its main feed gets data, and built the event tracking its analytics run on.',
    points: [
      'Feed query cut from 800 ms to 240 ms',
      '60% less load on the database',
      'If the cache goes down, the feed keeps serving from memory',
      'End-to-end event tracking across web, app and backend',
      'Content moderation pipeline: flag, review, block, appeal, restore',
    ],
    action: {
      label: 'Trace+ on Google Play',
      to: 'https://play.google.com/store/apps/details?id=com.trace.plus',
      style: 'bg-sky',
    },
  },
];
