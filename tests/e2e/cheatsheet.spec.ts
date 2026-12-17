/*
 * Cheatsheets: "copy" button, commands with variables.
 * The table of contents is tested in toc.spec.ts.
 * Tested on the first published cheatsheet in each language.
 */
import type { Page } from '@playwright/test';

import { cheatsheets, expect, test } from './helpers';

const sheetFr = cheatsheets('fr')[0];
const sheetEn = cheatsheets('en')[0];

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText());

test.describe('copy button', () => {
  test('copies the command without the "$" and confirms the copy', async ({ page }) => {
    await page.goto(sheetFr.path);
    // First shell command block without variables
    const block = page
      .locator('.cb:not([data-vars])')
      .filter({ has: page.locator('.prompt') })
      .first();
    const button = block.locator('[data-copy]');
    await expect(button).toBeVisible();
    await expect(button).toHaveText('copier');

    const expected = (await block.locator('pre code').innerText()).replace(/^\$\s*/gm, '').trim();
    await button.click();
    await expect(button).toHaveText('copié ✓');
    expect((await clipboard(page)).trim()).toBe(expected);
    expect(await clipboard(page)).not.toMatch(/^\$/m);
    await expect(button).toHaveText('copier', { timeout: 3000 }); // returns to the initial label
  });

  test('English labels on an EN cheatsheet', async ({ page }) => {
    await page.goto(sheetEn.path);
    const button = page.locator('.cb [data-copy]').first();
    await expect(button).toHaveText('copy');
    await button.click();
    await expect(button).toHaveText('copied ✓');
  });
});

test.describe('commands with variables', () => {
  test('each <name> is a field in the command; the copied text follows the input', async ({ page }) => {
    await page.goto(sheetFr.path);
    const block = page.locator('.cb[data-vars]').first();
    const vars: { name: string; placeholder: string }[] = JSON.parse((await block.getAttribute('data-vars'))!);
    const { name, placeholder } = vars[0];

    // The field replaces <name> inside the command
    const field = block.locator('pre').getByRole('textbox', { name });
    await expect(field).toBeVisible();
    await expect(field).toHaveAttribute('placeholder', `<${name}>`);
    await expect(block.locator('.v')).toHaveCount(0);

    // Empty field: <name> is copied
    const copy = block.locator('[data-copy]');
    await copy.click();
    expect(await clipboard(page)).toContain(`<${name}>`);

    // Hover shows the tooltip with the example value
    await field.hover();
    const tip = page.getByRole('tooltip');
    await expect(tip).toBeVisible();
    await expect(tip).toContainText(placeholder);

    await field.fill('42');
    await expect(tip).toBeHidden();
    await copy.click();
    const copied = await clipboard(page);
    expect(copied).toContain('42');
    expect(copied).not.toContain(`<${name}>`);
    expect(copied).not.toMatch(/^\$/m);
  });
});

test.describe('commands with variables, without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('<name> stays readable in the command', async ({ page }) => {
    await page.goto(sheetFr.path);
    const block = page.locator('.cb[data-vars]').first();
    const vars: { name: string }[] = JSON.parse((await block.getAttribute('data-vars'))!);
    await expect(block.locator(`.v[data-var="${vars[0].name}"]`).first()).toHaveText(`<${vars[0].name}>`);
  });
});
