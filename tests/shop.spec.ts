import {
  button, coin, coinsFor, dragToBasket, dragToCounter, dragToTill, enterAmount, expect, fillBasket, guess, inBasket,
  product, test, toPurse, toShop, toTill, amount,
} from './helpers';

test('adds by drag and tap, refuses what is not wanted, and puts back', async ({ page }) => {
  const { lines } = await toShop(page);
  const [first] = lines;

  await dragToBasket(page, product(page, first!.name));
  await expect(inBasket(page)).toHaveCount(1);
  if (first!.count > 1) await product(page, first!.name).click();
  await expect(inBasket(page)).toHaveCount(Math.min(first!.count, 2));

  const unwanted = ['Apple', 'Banana', 'Bread', 'Milk', 'Cheese'].find((n) => !lines.some((l) => l.name === n))!;
  await dragToBasket(page, product(page, unwanted));
  await expect(page.locator('.speech')).toHaveText(`${unwanted} is not on your list.`);

  const count = await inBasket(page).count();
  await inBasket(page).first().click();
  await expect(inBasket(page)).toHaveCount(count - 1);
});

test('the till waits for a complete list', async ({ page }) => {
  const { lines } = await toShop(page);
  await button(page, 'Pay at the till').click();
  await expect(page.locator('.speech')).toContainText('You still need more');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await fillBasket(page, lines);
  await dragToTill(page);
  await expect(page.getByRole('dialog', { name: 'How much will this basket cost?' })).toBeVisible();
});

test('guessing says higher or lower, then offers help', async ({ page }) => {
  const { total } = await toTill(page);
  const focusInDialog = () => page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'));
  expect(await focusInDialog()).toBe(true);
  await guess(page, total + 1);
  await expect(page.locator('.feedback')).toContainText('too much');
  await guess(page, total - 1);
  await expect(page.locator('.feedback')).toContainText('not enough');
  await guess(page, total + 1);
  await expect(page.getByText('Do you need help?')).toBeVisible();
  expect(await focusInDialog()).toBe(true);
  await button(page, "No, I'll keep guessing").click();
  await guess(page, total);
  await expect(page.getByText('Yes! It costs')).toBeVisible();
});

test('help adds one set at a time, with a hint, and notes are kept', async ({ page }) => {
  const { total } = await toTill(page, 'Hard');
  const notes = page.getByRole('textbox', { name: 'My notes' });
  await notes.fill('10 + 20\n= 30');
  await guess(page, total + 1);
  await button(page, 'Back to shop').click();
  await dragToTill(page);
  await expect(notes).toHaveValue('10 + 20\n= 30');

  await button(page, 'Help me').click();
  await guess(page, 1);
  await guess(page, 1);
  await expect(page.locator('.help-message')).toContainText('Pounds first');

  while (await page.locator('.help-sum').isVisible()) {
    const [a, b] = (await page.locator('.help-sum').innerText()).replace(' =', '').split(' + ');
    await enterAmount(page, amount(a!) + amount(b!));
    await button(page, 'Check').click();
  }
  await expect(page.getByText('Yes! It costs')).toBeVisible();
  await expect(notes).toHaveValue('10 + 20\n= 30');
});

test('paying needs the exact amount, then starts the next challenge', async ({ page }) => {
  const { total } = await toPurse(page);
  const coins = await coinsFor(page, total);
  const [first, ...rest] = coins;

  await button(page, 'Pay').last().click();
  await expect(page.locator('.pay-row')).toContainText('Not quite enough');

  await dragToCounter(page, coin(page, first!));
  for (const face of rest) await coin(page, face).click();
  await coin(page, '5p').click();
  await button(page, 'Pay').last().click();
  await expect(page.locator('.pay-row')).toContainText('too much');

  await button(page, 'Take back 5p').last().click();
  await button(page, 'Pay').last().click();
  await expect(page.getByRole('dialog', { name: 'Thank you!' })).toBeVisible();

  await button(page, 'Next challenge').click();
  await expect(page.getByText('Medium · Challenge 2')).toBeVisible();
});

test('can change difficulty or game after paying', async ({ page }) => {
  const { total } = await toPurse(page, 'Easy');
  for (const face of await coinsFor(page, total)) await coin(page, face).click();
  await button(page, 'Pay').last().click();
  await expect(button(page, 'Choose another game')).toBeVisible();
  await button(page, 'Change difficulty').click();
  await expect(page.getByRole('heading', { name: 'How tricky shall we make it?' })).toBeVisible();
});
