import { test, expect } from '@playwright/test';

test('Check if JS loads', async ({ page }) => {
  // Capture ALL console messages
  const logs: string[] = [];
  page.on('console', msg => {
    logs.push(`[${msg.type()}] ${msg.text()}`);
  });
  
  page.on('pageerror', err => {
    logs.push(`[PAGE ERROR] ${err.message}`);
  });

  // Capture network failures
  page.on('response', resp => {
    if (resp.status() >= 400) {
      logs.push(`[NETWORK ERROR] ${resp.url()} -> ${resp.status()}`);
    }
  });

  await page.goto('http://localhost:5173/', { timeout: 15000 });
  await page.waitForTimeout(3000);
  
  await page.screenshot({ path: 'test-results/final-check.png', fullPage: true });
  
  const rootHTML = await page.locator('#root').innerHTML();
  console.log('Root HTML:', rootHTML.substring(0, 500));
  
  console.log('ALL LOGS:');
  logs.forEach(log => console.log(' ', log));
  
  // Check if React rendered anything
  const hasContent = rootHTML.length > 0;
  console.log('React rendered:', hasContent);
  
  await page.pause();
});
