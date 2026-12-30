import { expect, test as base, type Page } from '@playwright/test';

/** Hai người dùng giả trong supabase/seed.sql. */
export const PEOPLE = { an: 'an@example.com', binh: 'binh@example.com' };

/** Mọi luồng đều phải không có lỗi console (docs/08-kiem-thu.md mục 3.6). */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, runTest) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    await runTest(page);
    expect(problems).toEqual([]);
  },
});

export async function signIn(page: Page, email: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill('local-only-123');
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.getByRole('navigation')).toBeVisible();
}

export async function expectNoSideScroll(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
}

export { expect };
