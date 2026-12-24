const { test, expect } = require('@playwright/test');
const { expectGameOverOverlay } = require('./helpers');

function getHostUrl(baseURL) {
  return `${baseURL || 'http://localhost:8000'}/penguindash.html`;
}

test.describe('Penguin Dash Game', () => {
  test('should report the final score when the last level is completed', async ({ page, baseURL }) => {
    await page.goto(getHostUrl(baseURL), { waitUntil: 'domcontentloaded' });

    const gameElem = page.frameLocator('iframe[src*="scenes/penguindash"]').locator('#module-penguindash');
    await expect(gameElem).toBeAttached({ timeout: 30000 });

    // Wait until Phaser has finished preloading and the game is running
    await expect.poll(() => gameElem.evaluate(() => {
      const game = window.Phaser && window.Phaser.GAMES.filter(Boolean).pop();
      return Boolean(game && game.state && game.state.current === 'Game' &&
          game.state.states.Game.penguin && !game.paused);
    }), { timeout: 30000 }).toBe(true);

    // Jump to the last level and put the penguin on the finish line
    await gameElem.evaluate(() => {
      const game = window.Phaser.GAMES.filter(Boolean).pop();
      const start = game.state.states.Game;
      const scoreboard = game.st_parent.scoreboard;
      scoreboard.addScore(50);

      // Record the score alongside each event, as randomly placed presents can add to it
      window.gameOverEvents = [];
      const fire = window.santaApp.fire;
      window.santaApp.fire = function(name, ...args) {
        if (name === 'analytics-track-game-over') {
          window.gameOverEvents.push({ detail: args[0], expectedScore: scoreboard.score });
        }
        return fire.call(this, name, ...args);
      };

      start.level = start.maxLevels;
      start.showLevel_();
      start.penguin.centerInElement(start.levels[start.level - 1].finish.group.getChildAt(0));
    });

    await expectGameOverOverlay(page);

    // The game over event should be sent once, with the final score
    await expect.poll(() => gameElem.evaluate(() => window.gameOverEvents.length)).toBe(1);
    const { detail, expectedScore } = await gameElem.evaluate(() => window.gameOverEvents[0]);
    expect(expectedScore).toBeGreaterThan(0);
    expect(detail).toMatchObject({ gameid: 'penguindash', score: expectedScore, level: 10 });
  });
});
