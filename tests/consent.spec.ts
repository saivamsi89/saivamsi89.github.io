import { test, expect } from '@playwright/test';

// Fresh browser: no saved choice
test.use({ storageState: { cookies: [], origins: [] } });

const stored = (page: any) => page.evaluate(() => JSON.parse(localStorage.getItem('nf-consent-v1') || 'null'));

test('banner shows on first visit with three choices and four categories', async ({ page }) => {
  await page.goto('/');
  const box = page.locator('#cookie-consent');
  await expect(box).toBeVisible();
  for (const name of ['Accept All', 'Reject All', 'Customize Preferences']) await expect(box.getByRole('button', { name })).toBeVisible();
  await box.getByRole('button', { name: 'Customize Preferences' }).click();
  for (const c of ['Necessary', 'Analytics', 'Functional', 'Marketing']) await expect(box.getByLabel(`${c} cookies`)).toHaveCount(1);
  await expect(box.locator('[data-cat=necessary]')).toBeDisabled();
  await expect(box.locator('input[type=email]')).toHaveCount(0); // never asks for an email
});

test('Reject All stores nothing optional and is remembered on the next page and visit', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Reject All' }).click();
  await expect(page.locator('#cookie-consent')).toBeHidden();
  const c = await stored(page);
  expect(c).toMatchObject({ v: '1.0', analytics: false, functional: false, marketing: false });
  expect(c.ts).toBeTruthy();
  await page.goto('/services/');
  await expect(page.locator('#cookie-consent')).toBeHidden();
  expect(await page.evaluate(() => (window as any).nfConsentAllows('analytics'))).toBe(false);
});

test('Accept All allows every category; Customize saves only the chosen ones', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Accept All' }).click();
  expect(await stored(page)).toMatchObject({ analytics: true, functional: true, marketing: true });

  await page.getByRole('link', { name: 'Cookie settings' }).evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(700); // lazily laid-out sections settle after a long scroll
  await page.getByRole('link', { name: 'Cookie settings' }).click();
  const box = page.locator('#cookie-consent');
  await expect(box).toBeVisible();
  await expect(box.locator('[data-cat=analytics]')).toBeChecked();
  await box.locator('[data-cat=analytics]').evaluate((el: HTMLInputElement) => el.click());
  await box.locator('[data-cat=marketing]').evaluate((el: HTMLInputElement) => el.click());
  await box.getByRole('button', { name: 'Save my choices' }).click();
  expect(await stored(page)).toMatchObject({ analytics: false, functional: true, marketing: false });
});

test('a changed policy version asks again', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('nf-consent-v1', JSON.stringify({ v: '0.9', id: 'b'.repeat(32), ts: 'x', analytics: true, functional: true, marketing: true })));
  await page.reload();
  await expect(page.locator('#cookie-consent')).toBeVisible();
});

test('banner works on the privacy page, which has its own "consent" heading', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/privacy-policy/');
  await expect(page.locator('#cookie-consent')).toBeVisible();
  await page.getByRole('button', { name: 'Reject All' }).click();
  await expect(page.locator('#cookie-consent')).toBeHidden();
  expect(errors).toEqual([]);
});
