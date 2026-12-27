import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = ['/', '/work/raghvi', '/work/secret-space'];

for (const path of [...pages, '/no-such-page']) {
  test(`${path} is accessible, self-contained and free of errors`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      // The browser logs the expected 404 status of the not-found page itself.
      if (message.type() === 'error' && !message.text().includes('404')) problems.push(message.text());
    });
    page.on('request', (request) => {
      if (!request.url().startsWith('http://127.0.0.1:4173')) problems.push(`Third party: ${request.url()}`);
    });

    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path, { waitUntil: 'networkidle' });
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((violation) => `${violation.id}: ${violation.nodes[0].html}`)).toEqual([]);
    }
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('title')).toHaveCount(1);
    expect(problems).toEqual([]);
  });

  test(`${path} never scrolls sideways`, async ({ page }) => {
    await page.goto(path);
    for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, `at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}

test('every page has its own title, description and canonical address', async ({ page }) => {
  const seen = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    const title = await page.title();
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(title).toContain('Vishal Singh Kushwaha');
    expect(new URL(canonical!).pathname).toBe(path);
    seen.add(title).add(description!);
  }
  expect(seen.size).toBe(pages.length * 2);
});

test('unknown addresses return a real 404', async ({ request }) => {
  for (const path of ['/no-such-page', '/work/no-such-project']) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
    expect(await response.text()).toContain('This page does not exist');
  }
});

test('robots.txt and sitemap.xml are real files', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.headers()['content-type']).toContain('text/plain');
  expect(await robots.text()).toContain('Sitemap: https://');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(pages.length);
});

test('the first phone screen shows the role and the main action', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  await expect(page.getByText('a software engineer')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('link', { name: 'See the work' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('link', { name: 'Resume' }).first()).toBeInViewport({ ratio: 1 });
});

test('the phone menu opens, closes with Escape and leads to a section', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work/raghvi', { waitUntil: 'networkidle' });
  const menu = page.locator('#site-menu');
  const button = page.getByRole('button', { name: 'Menu' });

  await button.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();

  await button.click();
  await menu.getByRole('link', { name: 'Experience' }).click();
  await expect(page).toHaveURL('/#experience');
  await expect(menu).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();
});

test('opening a case study moves focus to its heading', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Meet Raghvi' }).click();
  await expect(page).toHaveURL('/work/raghvi');
  await expect(page.locator('h1')).toBeFocused();
});

test('the 3D world draws', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveCSS('opacity', '1', { timeout: 15_000 });
});

test('the 3D world ends before the next section', async ({ page }) => {
  await page.goto('/');
  const heading = page.getByRole('heading', { name: 'Have an idea? Let’s build it.' });
  await heading.evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 200));
  const [canvas, title] = [await page.locator('canvas').boundingBox(), await heading.boundingBox()];
  expect(canvas!.y + canvas!.height).toBeLessThanOrEqual(title!.y);
});

test('the architecture follows the request and covers for LLM calls that are down', async ({ page }) => {
  await page.goto('/work/raghvi', { waitUntil: 'networkidle' });
  const status = page.locator('figure [aria-live]');
  await expect(status).toHaveText('The event, Meet link and invite go out when you confirm.');

  await page.getByRole('button', { name: 'Ask about mail' }).click();
  await expect(status).toContainText('real inbox');
  await page.getByRole('button', { name: 'Intent' }).click();
  await expect(status).toContainText('pattern parsers read the request');
  await page.getByRole('button', { name: 'Reply' }).click();
  await expect(status).toContainText('the next provider answers');
  // The boxes change colour gradually. Measure contrast once they have settled.
  await page.evaluate(() =>
    Promise.all(document.getAnimations().filter((one) => one instanceof CSSTransition).map((one) => one.finished)),
  );
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((violation) => violation.id)).toEqual([]);

  await page.getByRole('button', { name: 'Intent' }).click();
  await expect(status).not.toContainText('pattern parsers');
});

test('an email button starts a message to me', async ({ page }) => {
  for (const [path, button, words] of [
    ['/', 'Tell me about your project', 'talk about a project'],
    ['/', 'Discuss a role', 'discuss a role'],
    ['/work/raghvi', 'Ask to try Raghvi', 'try Raghvi'],
  ]) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: button }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const href = await dialog.getByRole('link', { name: 'Gmail' }).getAttribute('href');
    const message = new URL(href!).searchParams;
    expect(message.get('to')).toContain('@');
    expect(message.get('su')).toBeTruthy();
    expect(message.get('body')).toContain(words);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((violation) => violation.id)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  }
});

test('the first Tab stop is a visible skip link', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport({ ratio: 1 });
});

test('Archivo loads', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const loaded = await page.evaluate(() =>
    [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family.replaceAll('"', '')),
  );
  expect(loaded).toContain('Archivo');
});

test('JavaScript stays within budget, with the 3D world loaded separately', () => {
  const assets = 'build/client/assets';
  const size = (files: string[]) =>
    files.reduce((sum, file) => sum + gzipSync(readFileSync(`${assets}/${file}`)).length, 0) / 1024;
  const scripts = readdirSync(assets).filter((file) => file.endsWith('.js'));
  const world = scripts.filter((file) => file.startsWith('scene-'));
  expect(world).toHaveLength(1);
  expect(size(world)).toBeLessThan(200);
  expect(size(scripts.filter((file) => !world.includes(file)))).toBeLessThan(115);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('content, links and the menu still work', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.locator('#site-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: 'Meet Raghvi' }).click();
    await expect(page.locator('h1')).toHaveText('Your voice. Your assistant. Your world.');
  });
});
