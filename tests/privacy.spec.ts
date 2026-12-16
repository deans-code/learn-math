// A whole challenge by pointer and by keyboard. The shared fixture in helpers.ts fails
// either one on any off-origin request, error or content security policy violation.
import type { Locator, Page } from '@playwright/test';
import { button, coin, coinsFor, dragToCounter, expect, product, test, toTill, guess } from './helpers';

const MARKUP = '<img src=x onerror=alert(1)><script>alert(2)</script>';

async function expectNothingStored(page: Page) {
  expect(await page.context().cookies()).toEqual([]);
  const stored = await page.evaluate(async () => ({
    cookie: document.cookie,
    local: localStorage.length,
    session: sessionStorage.length,
    databases: (await indexedDB.databases()).length,
    caches: (await caches.keys()).length,
    workers: (await navigator.serviceWorker.getRegistrations()).length,
  }));
  expect(stored).toEqual({ cookie: '', local: 0, session: 0, databases: 0, caches: 0, workers: 0 });
}

async function expectForgottenOnReload(page: Page) {
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Learn Maths' })).toBeVisible();
}

test('playing by pointer stores and sends nothing', async ({ page }) => {
  let dialogs = 0;
  page.on('dialog', (dialog) => {
    dialogs++;
    void dialog.dismiss();
  });
  const { total } = await toTill(page);
  const notes = page.getByRole('textbox', { name: 'My notes' });
  await notes.fill(MARKUP);
  await expect(notes).toHaveValue(MARKUP);
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  await guess(page, total);
  await button(page, 'Open my purse and pay').click();
  for (const face of await coinsFor(page, total)) await dragToCounter(page, coin(page, face));
  await button(page, 'Pay').last().click();
  await expect(page.getByRole('dialog', { name: 'Thank you!' })).toBeVisible();
  expect(dialogs).toBe(0);
  await expectNothingStored(page);
  await expectForgottenOnReload(page);
});

/** Tabs until the control has focus, so it fails if the keyboard cannot reach it. */
async function reach(page: Page, target: Locator) {
  for (let i = 0; i < 60; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  throw new Error(`Cannot reach ${target} with the keyboard`);
}

async function press(page: Page, target: Locator) {
  await reach(page, target);
  await page.keyboard.press('Enter');
}

test('a challenge can be completed with only the keyboard', async ({ page }) => {
  await page.goto('/');
  await press(page, button(page, /Sam's Market/));
  await press(page, button(page, /^Medium/));
  const labels = await page.locator('.list-paper li').allInnerTexts();
  await press(page, button(page, 'Go shopping'));

  let total = 0;
  for (const label of labels) {
    const [count, word] = label.trim().split(' ');
    const name = word!.replace(/s$/, '');
    const item = product(page, name[0]!.toUpperCase() + name.slice(1));
    const price = parseInt((await item.getAttribute('aria-label'))!.split(', ')[1]!, 10);
    total += Number(count) * price;
    for (let i = 0; i < Number(count); i++) await press(page, item);
  }
  await press(page, button(page, /All found/));

  await reach(page, page.getByLabel('pounds'));
  await page.keyboard.type(String(Math.floor(total / 100)));
  await reach(page, page.getByLabel('pence'));
  await page.keyboard.type(String(total % 100));
  await page.keyboard.press('Enter');
  await press(page, button(page, 'Open my purse and pay'));

  for (const face of await coinsFor(page, total)) await press(page, coin(page, face));
  await press(page, button(page, 'Pay').last());
  await expect(page.getByRole('dialog', { name: 'Thank you!' })).toBeVisible();
  await press(page, button(page, 'Next challenge'));
  await expect(page.getByText('Medium · Challenge 2')).toBeVisible();
  await expectNothingStored(page);
});
