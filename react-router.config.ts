import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Config } from '@react-router/dev/config';
import { publishedProjects, projectPath } from './src/content/projects';
import { absoluteUrl } from './src/lib/site';

const pages = ['/', ...publishedProjects.map(projectPath)];

export default {
  appDirectory: 'src',
  ssr: false,
  prerender: [...pages, '/404'],

  async buildEnd({ reactRouterConfig }) {
    const out = join(reactRouterConfig.buildDirectory, 'client');

    // Static hosts serve /404.html, with status 404, for unknown URLs.
    await rename(join(out, '404', 'index.html'), join(out, '404.html'));
    await rm(join(out, '404'), { recursive: true });

    // Every route is pre-rendered, so the single-page fallback is unused.
    await rm(join(out, '__spa-fallback.html'), { force: true });

    const urls = pages.map((page) => `  <url><loc>${absoluteUrl(page)}</loc></url>`).join('\n');
    await writeFile(
      join(out, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    );

    // Fail the build, not the visitor, if pre-rendering stops producing real HTML.
    for (const page of pages) {
      const html = await readFile(join(out, page, 'index.html'), 'utf8');
      if (!html.includes('<h1')) throw new Error(`${page} was built without any content`);
    }
  },
} satisfies Config;
