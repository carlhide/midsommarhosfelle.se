import { test, expect } from '@playwright/test';

test('Midsommar site loads', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await expect(page).toHaveTitle(/Midsommar/);
  await page.screenshot({ path: 'test-results/home.png' });
});