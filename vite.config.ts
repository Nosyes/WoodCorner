import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Phải khớp tên repo GitHub, kể cả chữ hoa. deploy.yml truyền tên repo thật qua BASE_PATH.
  base: process.env.BASE_PATH ?? '/WoodCorner/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    env: { VITE_SUPABASE_URL: 'http://localhost:54321', VITE_SUPABASE_ANON_KEY: 'test-key' },
    include: ['src/**/*.test.{ts,tsx}', 'supabase/functions/**/*.test.ts'],
    setupFiles: ['./src/test/setup.ts'],
  },
});
