import { test, expect } from '@playwright/test';

// This test assumes the app is running in dev mode (make dev)
test.describe('OSC3 Control', () => {
  test('OSC3 rocker switch toggles between keyboard tracking and LFO', async ({ page }) => {
    await page.goto('http://localhost:5173');

    // Find OSC3 rocker switch and toggle OFF (LFO mode)
    const osc3Switch = await page.getByTestId('osc3-control');
    await osc3Switch.click();
    // Play a key and check for LFO indicator (UI or DOM state)
    const key = await page.getByTestId('key-C4');
    await key.click();
    // Check for LFO mode indicator (could be a class, label, or DOM state)
    // This is a placeholder; update with actual selector/logic
    const lfoIndicator = await page.getByTestId('osc3-lfo-indicator');
    await expect(lfoIndicator).toBeVisible();

    // Toggle OSC3 rocker switch ON (keyboard tracking)
    await osc3Switch.click();
    await key.click();
    // Check for keyboard tracking indicator
    const trackingIndicator = await page.getByTestId('osc3-tracking-indicator');
    await expect(trackingIndicator).toBeVisible();
  });
});
