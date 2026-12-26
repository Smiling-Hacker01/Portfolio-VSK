import type { MetaDescriptor } from 'react-router';
import { profile } from '../content/profile';

const siteUrl = 'https://portfolio-vsk-rust.vercel.app';

export function absoluteUrl(path: string) {
  return new URL(path, siteUrl).href;
}

export function pageMeta(page: { title: string; description: string; path: string }): MetaDescriptor[] {
  const url = absoluteUrl(page.path);
  return [
    { title: page.title },
    { name: 'description', content: page.description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: profile.name },
    { property: 'og:title', content: page.title },
    { property: 'og:description', content: page.description },
    { property: 'og:url', content: url },
    { name: 'twitter:card', content: 'summary' },
  ];
}
