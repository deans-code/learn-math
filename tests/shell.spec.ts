import { button, expect, test, toShop } from './helpers';

test('serves the page with its security headers and own fonts', async ({ page }) => {
  const response = await page.goto('/');
  const headers = response!.headers();
  expect(headers['content-security-policy']).toContain("default-src 'none'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('no-referrer');
  expect(headers['permissions-policy']).toContain('camera=()');
  expect(headers['strict-transport-security']).toContain('max-age=');
  await expect(page.getByRole('heading', { name: 'Learn Maths' })).toBeVisible();
  expect(await page.evaluate(async () => (await document.fonts.load("800 20px 'Baloo 2'")).length)).toBeGreaterThan(0);
});

test('welcome screen offers the shop, and the other games do nothing', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Game 2').click();
  await page.getByText('Game 3').click();
  await expect(page.getByText('Which game would you like to play?')).toBeVisible();
  await button(page, /Sam's Market/).click();
  await expect(page.getByRole('heading', { name: 'How tricky shall we make it?' })).toBeVisible();
  await button(page, 'Back to games').click();
  await expect(page.getByRole('heading', { name: 'Learn Maths' })).toBeVisible();
});

test('Games leaves the shop and discards the challenge', async ({ page }) => {
  await toShop(page);
  await button(page, 'Games').click();
  await button(page, /Sam's Market/).click();
  await expect(page.getByRole('heading', { name: 'How tricky shall we make it?' })).toBeVisible();
});

for (const [width, height] of [[1280, 800], [1024, 768]] as const) {
  test(`everything fits at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await toShop(page);
    for (const control of await page.getByRole('button').all()) {
      await expect(control).toBeInViewport({ ratio: 0.99 });
    }
  });
}

test('asks to turn a portrait screen and keeps progress', async ({ page }) => {
  await toShop(page);
  const said = await page.locator('.speech').innerText();
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.getByText('Please turn your device sideways')).toBeVisible();
  await expect(page.locator('[data-stage]')).toBeHidden();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.getByText('Please turn your device sideways')).toBeHidden();
  await expect(page.locator('.speech')).toHaveText(said);
});
