import { expect, test, type Page } from '@playwright/test';

// Walzwerk = seed centre, so Alex stays where the seed put him
const WALZWERK = { latitude: 47.5088, longitude: 7.6167 };

// the tests share one database, so run them one after the other
test.describe.configure({ mode: 'serial' });
test.use({ geolocation: WALZWERK, permissions: ['geolocation'] });

async function loginAsAlex(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByText('Alex Weber').click();
  await page.waitForURL('**/tabs/map');
  await expect(page.locator('.leaflet-tooltip').first()).toBeVisible();
}

test('1 – map shows the people nearby', async ({ page }) => {
  await loginAsAlex(page);
  await expect(page.locator('.leaflet-tooltip', { hasText: 'You' })).toBeVisible();
  for (const name of ['Lea Hoffmann', 'Bawan', 'Ben Fischer', 'Jonas Becker', 'Mila Wagner']) {
    await expect(page.locator('.leaflet-tooltip', { hasText: name })).toBeVisible();
  }
});

test('2a – people further than 100 m cannot be rated', async ({ page }) => {
  await loginAsAlex(page); // Lea is ~230 m from the Walzwerk
  await page.locator('.leaflet-tooltip', { hasText: 'Lea Hoffmann' }).click();
  await page.waitForURL('**/person/**');
  await expect(page.getByText('Get closer to rate Lea Hoffmann')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Give +1' })).toHaveCount(0);
});

test('2 – give + karma, change it to −, take it back', async ({ page, context }) => {
  await context.setGeolocation({ latitude: 47.5072, longitude: 7.6184 }); // right next to Lea
  await loginAsAlex(page);
  await page.locator('.leaflet-tooltip', { hasText: 'Lea Hoffmann' }).click();
  await page.waitForURL('**/person/**');
  const karma = page.locator('app-person .score__value');
  const start = Number((await karma.textContent())!.replace(/[^\d-]/g, ''));

  await page.getByRole('button', { name: 'Give +1' }).click();
  await expect(karma).toHaveText(`+${start + 1}`);
  await page.getByRole('button', { name: 'Give −1' }).click();
  await expect(karma).toHaveText(`+${start - 1}`);
  await page.getByRole('button', { name: 'Give −1' }).click(); // tap again = undo
  await expect(karma).toHaveText(`+${start}`);
});

test('3 – warning about negative karma nearby', async ({ page }) => {
  await loginAsAlex(page);
  await expect(page.locator('ion-toast')).toHaveText(/Person with negative karma nearby/);
});

test('4 – leaderboard top and bottom', async ({ page }) => {
  await loginAsAlex(page);
  await page.locator('ion-tab-button[tab=leaderboard]').click();
  const first = page.locator('app-leaderboard ion-item').first();
  await expect(first).toContainText('Lea Hoffmann');
  await expect(page.locator('app-leaderboard ion-item', { hasText: '(You)' })).toContainText('Alex Weber');
  await page.locator('ion-segment-button[value=bottom]').click();
  await expect(first).toContainText('Bawan');
});

test('5 – set my alert radius (new profile, then delete it)', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('link', { name: 'New profile' }).click();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Name cannot be empty')).toBeVisible();

  await page.locator('ion-input input').fill('E2E Test');
  const range = page.locator('ion-range .range-bar-container');
  const box = (await range.boundingBox())!;
  await range.click({ position: { x: box.width - 1, y: box.height / 2 } }); // far right ≈ maximum
  const value = page.locator('ion-range [slot=end]');
  await expect(value).not.toHaveText('250 m');
  const chosen = (await value.textContent())!.trim(); // e.g. "997 m"
  expect(parseInt(chosen)).toBeGreaterThan(900);
  await page.getByRole('button', { name: 'Save' }).click();
  await page.waitForURL('**/tabs/map');

  await page.locator('ion-tab-button[tab=profile]').click();
  await expect(page.locator('app-profile')).toContainText('E2E Test');
  await expect(page.locator('app-profile')).toContainText(chosen);

  // clean up
  await page.getByText('Delete profile').click();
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

test('7 – dark mode can be switched and is remembered', async ({ page }) => {
  await loginAsAlex(page);
  await page.locator('ion-tab-button[tab=profile]').click();
  const html = page.locator('html');
  await page.locator('ion-toggle').click();
  await expect(html).toHaveClass(/ion-palette-dark/);
  await page.reload();
  await expect(html).toHaveClass(/ion-palette-dark/);
  await page.locator('ion-toggle').click();
  await expect(html).not.toHaveClass(/ion-palette-dark/);
});

test('offline – banner and last loaded people', async ({ page, context }) => {
  await loginAsAlex(page);
  await context.setOffline(true);
  await expect(page.getByText('Offline – showing last loaded data')).toBeVisible();
  await page.getByRole('button', { name: 'Reload' }).click();
  await expect(page.locator('.leaflet-tooltip', { hasText: 'Lea Hoffmann' })).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText('Offline – showing last loaded data')).toHaveCount(0);
});
