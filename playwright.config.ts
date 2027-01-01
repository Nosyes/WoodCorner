import { defineConfig } from '@playwright/test';

// Cần Supabase local (hoặc CI) và VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY trỏ tới đó.
const port = process.env.E2E_PORT ?? '4173';
const appUrl = `http://localhost:${port}/WoodCorner/`;

export default defineConfig({
  testDir: 'e2e',
  workers: 1, // các luồng dùng chung một DB
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ...(process.env.CI ? ([['github']] as const) : [])],
  use: {
    baseURL: appUrl,
    locale: 'vi-VN',
    channel: process.env.E2E_CHANNEL,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 780 }, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${port} --strictPort`,
    url: appUrl,
    reuseExistingServer: !process.env.CI,
  },
});
