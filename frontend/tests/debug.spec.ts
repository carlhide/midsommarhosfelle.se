import { test, expect } from '@playwright/test';

test('Debug Midsommar site', async ({ page }) => {
  // Capture ALL console output
  const logs: string[] = [];
  page.on('console', msg => {
    const type = msg.type();
    const text = msg.text();
    logs.push(`[${type}] ${text}`);
    console.log(`BROWSER ${type}: ${text}`);
  });
  
  page.on('pageerror', err => {
    logs.push(`[PAGE ERROR] ${err.message}`);
    console.log(`BROWSER ERROR: ${err.message}`);
  });

  // Go to home page
  await page.goto('http://localhost:5173/', { timeout: 15000 });
  
  // Wait a bit for React to render
  await page.waitForTimeout(3000);
  
  // Take screenshot
  await page.screenshot({ path: 'test-results/debug.png', fullPage: true });
  console.log('Screenshot saved to test-results/debug.png');
  
  // Get page HTML
  const html = await page.content();
  console.log('Page HTML (first 1000 chars):', html.substring(0, 1000));
  
  // Check if root div has content
  const rootHTML = await page.locator('#root').innerHTML();
  console.log('Root div content:', rootHTML.substring(0, 500));
  
  // Print all console logs
  console.log('ALL BROWSER LOGS:');
  logs.forEach(log => console.log(' ', log));
  
  // Pause to inspect
  await page.pause();
});
