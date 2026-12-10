import { expect, test, type Page } from '@playwright/test';

// Walzwerk = seed centre, so Alex stays where the seed put him
const WALZWERK = { latitude: 47.5088, longitude: 7.6167 };

// the tests share one database, so run them one after the other
test.describe.configure({ mode: 'serial' });
test.use({ geolocation: WALZWERK, permissions: ['geolocation'] });

/** A person on the map: their face marker (Leaflet puts the title on the marker element). */
const marker = (page: Page, name: string) => page.locator(`.bot-marker[title^="${name},"]`);

async function loginAsAlex(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByText('Alex Weber').click();
  await page.waitForURL('**/tabs/map');
  await expect(page.locator('.bot-marker').first()).toBeVisible();
}

test('1 – map shows the people nearby', async ({ page }) => {
  await loginAsAlex(page);
  await expect(page.locator('.me-marker')).toBeVisible();
  for (const name of ['Lea Hoffmann', 'Bawan', 'Ben Fischer', 'Jonas Becker', 'Mila Wagner']) {
    await expect(marker(page, name)).toBeVisible();
  }
  await expect(page.getByText(/\d+ nearby/)).toBeVisible();
});

test('2a – people further than 100 m cannot be rated', async ({ page }) => {
  await loginAsAlex(page); // Lea is ~230 m from the Walzwerk
  await marker(page, 'Lea Hoffmann').click();
  await page.waitForURL('**/person/**');
  await expect(page.getByText('Get closer to rate Lea Hoffmann')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Give +1' })).toHaveCount(0);
});

test('2 – give + karma, change it to −, take it back', async ({ page, context }) => {
  await context.setGeolocation({ latitude: 47.5072, longitude: 7.6184 }); // right next to Lea
  await loginAsAlex(page);
  await marker(page, 'Lea Hoffmann').click();
  await page.waitForURL('**/person/**');
  const karma = page.locator('app-person .hero .karma-pill');
  const start = Number((await karma.textContent())!.replace(/[^\d-]/g, ''));

  await page.getByRole('button', { name: 'Give +1' }).click();
  await expect(karma).toHaveText(`+${start + 1} karma`);
  await expect(page.locator('ion-toast')).toHaveText(/\+1 for Lea Hoffmann/);
  await page.getByRole('button', { name: 'Give −1' }).click();
  await expect(karma).toHaveText(`+${start - 1} karma`);
  await page.getByRole('button', { name: 'Give −1' }).click(); // tap again = take it back
  await expect(karma).toHaveText(`+${start} karma`);
});

test('3 – warning about bad karma nearby', async ({ page }) => {
  await loginAsAlex(page);
  const card = page.locator('.warning-card');
  await expect(card).toContainText('Watch out');
  await expect(card).toContainText(/Bawan is \d+ m away\. Their karma is -\d+\./);
});

test('4 – leaderboard best and worst', async ({ page }) => {
  await loginAsAlex(page);
  await page.locator('ion-tab-button[tab=leaderboard]').click();
  const first = page.locator('app-leaderboard .podium__place--first');
  await expect(first).toContainText('Lea Hoffmann');
  await expect(page.locator('app-leaderboard .you')).toContainText(/You're #\d+/);
  await page.locator('ion-segment-button[value=bottom]').click();
  await expect(first).toContainText('Bawan');
});

test('5 – set my warning radius (new profile, then delete it)', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('link', { name: 'New profile' }).click();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Name cannot be empty')).toBeVisible();

  await page.locator('ion-input input').fill('E2E Test');
  const range = page.locator('ion-range .range-bar-container');
  const box = (await range.boundingBox())!;
  await range.click({ position: { x: box.width - 1, y: box.height / 2 } }); // far right = 500 m (snaps to 50 m steps)
  await expect(page.locator('ion-range [slot=end]')).toHaveText('500 m');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.waitForURL('**/tabs/map');

  await page.locator('ion-tab-button[tab=profile]').click();
  await expect(page.locator('app-profile h1')).toHaveText('E2E Test');
  await expect(page.locator('app-profile ion-range')).toHaveJSProperty('value', 500);

  // clean up
  await page.getByRole('button', { name: 'Delete profile' }).click();
  await page.locator('ion-alert button', { hasText: 'Delete' }).click();
  await page.waitForURL('**/login');
  await expect(page.getByText('E2E Test')).toHaveCount(0);
});

test('6 – shake reloads the map', async ({ page }) => {
  let saves = 0;
  page.on('request', (r) => {
    if (r.url().includes('/rest/v1/locations') && r.method() === 'POST') saves++;
  });
  await loginAsAlex(page);
  await expect.poll(() => saves).toBe(1);
  await page.evaluate(() =>
    window.dispatchEvent(
      new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x: 30, y: 0, z: 9.8 } }),
    ),
  );
  await expect.poll(() => saves).toBe(2);
});

test('7 – night mode can be chosen and is remembered', async ({ page }) => {
  await loginAsAlex(page);
  await page.locator('ion-tab-button[tab=profile]').click();
  const html = page.locator('html');
  await page.locator('ion-segment-button[value=dark]').click();
  await expect(html).toHaveClass(/ion-palette-dark/);
  await page.reload();
  await expect(html).toHaveClass(/ion-palette-dark/);
  await page.locator('ion-segment-button[value=light]').click();
  await expect(html).not.toHaveClass(/ion-palette-dark/);
  await page.locator('ion-segment-button[value=system]').click();
});

test('offline – chip and last loaded people', async ({ page, context }) => {
  await loginAsAlex(page);
  await context.setOffline(true);
  await expect(page.getByText("You're offline")).toBeVisible();
  await page.getByRole('button', { name: 'Look again' }).click();
  await expect(marker(page, 'Lea Hoffmann')).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText("You're offline")).toHaveCount(0);
});
