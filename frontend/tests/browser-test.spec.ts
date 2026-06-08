import { test, expect } from '@playwright/test';

test('Browse Midsommar site', async ({ page }) => {
  // Capture console errors
  const errors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push('CONSOLE ERROR: ' + msg.text());
    }
  });
  page.on('pageerror', err => {
    errors.push('PAGE ERROR: ' + err.message);
  });

  // Go to home page
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  
  // Wait for React to render (look for the h1)
  await page.waitForSelector('h1', { timeout: 10000 });
  
  // Take screenshot
  await page.screenshot({ path: 'test-results/home.png', fullPage: true });
  console.log('Screenshot saved to test-results/home.png');
  
  // Get page content to debug
  const bodyText = await page.textContent('body');
  console.log('Page text:', bodyText?.substring(0, 500));
  
  // Check for errors
  if (errors.length > 0) {
    console.log('ERRORS FOUND:');
    errors.forEach(err => console.log(' -', err));
  } else {
    console.log('No console errors!');
  }
  
  // Try to find and click the songs link
  const songsLink = await page.locator('a[href="/songs"]').first();
  if (await songsLink.isVisible()) {
    await songsLink.click();
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'test-results/songs.png', fullPage: true });
    console.log('Navigated to songs page');
  } else {
    console.log('Songs link not found, taking debug screenshot');
    await page.screenshot({ path: 'test-results/debug.png', fullPage: true });
  }
  
  // Pause to keep browser open
  await page.pause();
});
