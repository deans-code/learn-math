import { expect, test as base, type Locator, type Page } from '@playwright/test';

/**
 * Every test also checks that the app stayed on its own origin, raised no errors
 * and never broke its content security policy.
 */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page, baseURL }, use) => {
      const problems: string[] = [];
      page.on('request', (request) => {
        if (new URL(request.url()).origin !== baseURL) problems.push(`off-origin request: ${request.url()}`);
      });
      page.on('response', (response) => {
        if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
      });
      page.on('pageerror', (error) => problems.push(`error: ${error.message}`));
      page.on('console', (message) => {
        // Safari ignores interactive-widget; its keyboard already overlays the page.
        if (message.text().includes('"interactive-widget" not recognized')) return;
        if (message.type() === 'error' || message.type() === 'warning') problems.push(`console: ${message.text()}`);
      });
      await page.exposeFunction('reportViolation', (text: string) => problems.push(`policy violation: ${text}`));
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (e) => {
          (window as unknown as { reportViolation: (t: string) => void }).reportViolation(`${e.violatedDirective} ${e.blockedURI}`);
        });
      });
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** Converts a point on the 1280 by 800 stage to a point on the page. */
async function onPage(page: Page, x: number, y: number) {
  const box = (await page.locator('[data-stage]').boundingBox())!;
  return { x: box.x + (x * box.width) / 1280, y: box.y + (y * box.height) / 800 };
}

export async function dragTo(page: Page, what: Locator, x: number, y: number) {
  const box = (await what.boundingBox())!;
  const to = await onPage(page, x, y);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 5 });
  await page.mouse.up();
}

export const dragToBasket = (page: Page, what: Locator) => dragTo(page, what, 250, 730);
export const dragToTill = (page: Page) => dragTo(page, page.locator('.basket-handle'), 1140, 380);
export const dragToCounter = (page: Page, what: Locator) => dragTo(page, what, 300, 560);

export const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
export const product = (page: Page, name: string) => button(page, new RegExp(`^${name},`));
export const inBasket = (page: Page) => button(page, /^Put back/);

export async function toList(page: Page, level: 'Easy' | 'Medium' | 'Hard' = 'Medium') {
  await page.goto('/');
  await button(page, /Sam's Market/).click();
  await button(page, new RegExp(`^${level}`)).click();
  await expect(page.getByRole('heading', { name: 'Your shopping list' })).toBeVisible();
}

export interface Line { name: string; count: number; price: number }

const pence = (text: string) => (text.startsWith('£') ? Math.round(Number(text.slice(1)) * 100) : parseInt(text, 10));
export const amount = pence;

/** Reads the list from its screen, goes shopping, and reads each price from the shelf. */
export async function toShop(page: Page, level: 'Easy' | 'Medium' | 'Hard' = 'Medium') {
  await toList(page, level);
  const labels = await page.locator('.list-paper li').allInnerTexts();
  await button(page, 'Go shopping').click();
  const lines: Line[] = [];
  for (const label of labels) {
    const [, count, word] = label.trim().match(/^(\d) (\w+)$/)!;
    const name = ['Apple', 'Banana', 'Bread', 'Milk', 'Cheese', 'Juice', 'Cookie', 'Carrot'].find((n) =>
      word!.startsWith(n.toLowerCase()))!;
    const spoken = (await product(page, name).getAttribute('aria-label'))!;
    lines.push({ name, count: Number(count), price: pence(spoken.split(', ')[1]!.split('. ')[0]!) });
  }
  return { lines, total: lines.reduce((sum, line) => sum + line.count * line.price, 0) };
}

export async function fillBasket(page: Page, lines: Line[]) {
  for (const line of lines) {
    for (let i = 0; i < line.count; i++) await dragToBasket(page, product(page, line.name));
  }
}

export async function toTill(page: Page, level: 'Easy' | 'Medium' | 'Hard' = 'Medium') {
  const shop = await toShop(page, level);
  await fillBasket(page, shop.lines);
  await dragToTill(page);
  await expect(page.getByRole('dialog', { name: 'How much will this basket cost?' })).toBeVisible();
  return shop;
}

export async function enterAmount(page: Page, value: number) {
  await page.getByLabel('pounds').fill(String(Math.floor(value / 100)));
  await page.getByLabel('pence').fill(String(value % 100));
}

export async function guess(page: Page, value: number) {
  await enterAmount(page, value);
  await button(page, 'Check').click();
}

export async function toPurse(page: Page, level: 'Easy' | 'Medium' | 'Hard' = 'Medium') {
  const shop = await toTill(page, level);
  await guess(page, shop.total);
  await button(page, 'Open my purse and pay').click();
  return shop;
}

/** The coins, largest first, that make up an amount from what is in the purse. */
export async function coinsFor(page: Page, value: number) {
  const labels = await page.getByRole('button', { name: /^Take a / }).evaluateAll((buttons) =>
    buttons.map((b) => b.getAttribute('aria-label')!));
  const coins: string[] = [];
  let due = value;
  for (const label of labels) {
    const [, face, left] = label.match(/^Take a (\S+) coin, (\d+) left$/)!;
    for (let i = 0; i < Number(left) && due >= pence(face!); i++) {
      coins.push(face!);
      due -= pence(face!);
    }
  }
  expect(due).toBe(0);
  return coins;
}

export const coin = (page: Page, face: string) => button(page, new RegExp(`^Take a ${face} coin`));
