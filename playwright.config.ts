import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4402';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  globalTimeout: 10 * 60_000,
  use: { baseURL, trace: 'on-first-retry' },
  webServer: {
    command: 'pnpm exec http-server dist/storybook -a 127.0.0.1 -p 4402 -s',
    url: baseURL,
    timeout: 60_000,
    reuseExistingServer: !process.env['CI'],
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
    },
  ],
});
