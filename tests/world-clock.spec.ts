import { test, expect } from '@playwright/test';
import path from 'path';

test.describe('World Clock', () => {
    const filePath = 'file://' + path.resolve(__dirname, '../index.html');

    test('should have the correct title', async ({ page }) => {
        await page.goto(filePath);
        await expect(page).toHaveTitle(/World Clock/);
    });

    test('should display all expected clock cards', async ({ page }) => {
        await page.goto(filePath);
        const locations = [
            { name: 'Cabin John', region: 'MD', flag: '🇺🇸' },
            { name: 'Redmond', region: 'WA', flag: '🇺🇸' },
            { name: 'Beijing', region: 'CN', flag: '🇨🇳' },
            { name: 'London', region: 'UK', flag: '🇬🇧' },
        ];

        const clockCards = page.locator('.time-card');
        await expect(clockCards).toHaveCount(locations.length);

        for (const loc of locations) {
            const card = page.locator('.time-card', { hasText: loc.name });
            await expect(card).toBeVisible();
            await expect(card.locator('.flag')).toHaveText(loc.flag);
            await expect(card.locator('.region')).toHaveText(loc.region);
            await expect(card.locator('.time')).not.toBeEmpty();
        }
    });

    test('should show live time updates using mocked clock', async ({ page }) => {
        // Install clock before navigation
        await page.clock.install({ time: new Date('2026-02-07T22:30:00Z') });
        await page.goto(filePath);

        const timeDisplay = page.locator('.time').first();
        const initialTime = await timeDisplay.innerText();

        // Fast forward 2 minutes to ensure we cross a minute boundary if needed
        // or to simply trigger the interval.
        await page.clock.fastForward('02:00');

        // In Playwright, some UI updates might need a tiny bit of "real" time to paint or for the interval to fire
        // However, fastForward should be synchronous for the timers.

        const updatedTime = await timeDisplay.innerText();

        console.log(`Initial: ${initialTime}, Updated: ${updatedTime}`);
        expect(updatedTime).not.toBe(initialTime);
    });

    test('should indicate day or night accurately', async ({ page }) => {
        // 12 PM UTC
        await page.clock.install({ time: new Date('2026-02-07T12:00:00Z') });
        await page.goto(filePath);

        const cards = page.locator('.time-card');
        const count = await cards.count();
        for (let i = 0; i < count; i++) {
            const card = cards.nth(i);
            const className = await card.getAttribute('class');
            expect(className).toMatch(/day|night/);
        }
    });
});
