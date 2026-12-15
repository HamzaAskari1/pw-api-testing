import { test, expect } from '@playwright/test';
import tags from '../test-data/tags.json'

test.beforeEach(async ({ page }) => {

  await page.route('*/**/api/tags', async (route) => {
    route.fulfill({
      json: tags
    });
  });
  // Go to the starting url before each test.
  await page.goto('https://conduit.bondaracademy.com/')
})


test('has title', async ({ page }) => {
  await expect(page.locator('.navbar-brand')).toHaveText('conduit')
  await expect(page.locator('.sidebar .tag-pill')).toContainText(['Automation', 'Testing', 'Hamza'])
});


