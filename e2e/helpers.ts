import { expect, test as base, type BrowserContext, type Page } from '@playwright/test';

/** Hai người dùng giả trong supabase/seed.sql. */
export const PEOPLE = { an: 'an@example.com', binh: 'binh@example.com' };

interface Fixtures {
  page: Page;
  /** Mở app bằng một người, trong trình duyệt riêng như một điện thoại khác. */
  openAs: (email: string, path: string) => Promise<Page>;
}

function collectProblems(page: Page, problems: string[]) {
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
}

/** Mọi luồng đều phải không có lỗi console (docs/08-kiem-thu.md mục 3.6). */
export const test = base.extend<Fixtures>({
  page: async ({ page }, runTest) => {
    const problems: string[] = [];
    collectProblems(page, problems);
    await runTest(page);
    expect(problems).toEqual([]);
  },
  openAs: async ({ browser, contextOptions, viewport, hasTouch, baseURL, locale }, runTest) => {
    const problems: string[] = [];
    const contexts: BrowserContext[] = [];
    await runTest(async (email, path) => {
      const context = await browser.newContext({
        ...contextOptions,
        viewport,
        hasTouch,
        ...(baseURL ? { baseURL } : {}),
        ...(locale ? { locale } : {}),
      });
      contexts.push(context);
      const page = await context.newPage();
      collectProblems(page, problems);
      await page.goto(path);
      await signIn(page, email);
      return page;
    });
    await Promise.all(contexts.map((context) => context.close()));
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
