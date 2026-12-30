const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('html lang is a valid language tag', async ({ page }) => {
  const lang = await page.locator('html').getAttribute('lang');
  expect(lang).toMatch(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/);
});

test('tagline does not contain "preserving"', async ({ page }) => {
  const tagline = page.locator('p.tagline');
  await expect(tagline).toContainText('The premier repository for Nintendo Wii and GameCube homebrew, WADs, and files.');
  await expect(tagline).not.toContainText('preserving');
});

test('fonts are loading correctly (no 404s)', async ({ page }) => {
  const missingResources = [];
  page.on('response', response => {
    if (response.status() === 404) {
      missingResources.push(response.url());
    }
  });
  
  await page.reload();
  const missingFonts = missingResources.filter(url => /\.woff2?(\?|$)/i.test(url));
  expect(missingFonts).toEqual([]);
});

test('Materialize v2.3.3 is loaded', async ({ page }) => {
  const version = await page.evaluate(() => M.version);
  expect(version).toBe('2.3.3');
});

test('JSON-LD description is correct', async ({ page }) => {
  const jsonLd = await page.evaluate(() => {
    const script = document.querySelector('script[type="application/ld+json"]');
    return JSON.parse(script.textContent);
  });
  expect(jsonLd.description).toContain('Wii and GameCube');
});

test('Konami code triggers the barrel roll', async ({ page }) => {
  for (const key of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a', 'Enter']) {
    await page.keyboard.press(key);
  }

  await expect(page.locator('body')).toHaveClass(/barrel-roll/);
});

test('canonical URL, social image and sitemap are well formed', async ({ page, request }) => {
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://mariocube.com/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://mariocube.com/images/MarioCube.png');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('<loc>https://mariocube.com/</loc>');
  expect((await request.get('/llms.txt')).ok()).toBeTruthy();
});

test('404 page and dev server security checks', async ({ request }) => {
  const missing = await request.get('/definitely-does-not-exist');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('404');

  const traversal = await request.get('/..%2fpackage.json');
  expect(traversal.status()).toBe(403);

  const nullByte = await request.get('/index.html%00.png');
  expect(nullByte.status()).toBe(400);

  const head404 = await request.head('/definitely-does-not-exist');
  expect(head404.status()).toBe(404);
});
