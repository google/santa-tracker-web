const { test, expect } = require('@playwright/test');
const { expectGameOverOverlay } = require('./helpers');

const CHARACTERS = [
  'santa',
  'penguin',
  'gingerbread-man',
  'rudolph',
  'pegman',
  'mrs-claus',
];

function getHostUrl(baseURL) {
  return `${baseURL || 'http://localhost:8000'}/santasearch.html`;
}

test.describe('Santa Search Game', () => {
  test('should dismiss win screen and allow restarting after winning', async ({ page, baseURL }) => {
    await page.goto(getHostUrl(baseURL), { waitUntil: 'domcontentloaded' });

    const frameLoc = page.frameLocator('iframe[src*="santasearch"]');
    const chooseMap = frameLoc.locator('.choose-map');
    await expect(chooseMap).toBeVisible({ timeout: 30000 });

    // Choose the museum map
    await frameLoc.locator('.choose-map__option[data-map="museum"]').click();
    await expect(chooseMap).not.toBeVisible({ timeout: 10000 });
    await expect(frameLoc.locator('.map__svg')).toBeAttached({ timeout: 10000 });

    // Find all six characters to win the game
    for (const name of CHARACTERS) {
      await frameLoc.locator(`.character-collider--${name}`).click({ force: true });
      await expect(frameLoc.locator(`.drawer__item--${name}.drawer__item--found`)).toBeAttached();
    }

    // Win screen overlay should appear
    await expectGameOverOverlay(page);

    // Click Play Again on the win screen
    await page.locator('santa-overlay #playagainButton').click();

    // Win screen should stay hidden and choose-map overlay should be shown again
    const overlay = page.locator('santa-overlay');
    await expect(overlay).toBeHidden();
    await expect(chooseMap).toBeVisible();

    // Wait several animation frames to ensure gameover does not re-trigger
    await page.evaluate(() => new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }));
    await expect(overlay).toBeHidden();
    await expect(chooseMap).toBeVisible();

    // Verify the player can pick a map and start a fresh round
    await frameLoc.locator('.choose-map__option[data-map="museum"]').click();
    await expect(chooseMap).not.toBeVisible({ timeout: 10000 });
    await expect(frameLoc.locator('.drawer__item--found')).toHaveCount(0);
    await expect(overlay).toBeHidden();
  });
});
