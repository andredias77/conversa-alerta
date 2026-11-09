import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: /.*\.spec\.mjs/,
  timeout: 60_000,
  workers: 1,
  fullyParallel: false,
  reporter: [['list']],
  webServer: [
    { command: 'node tests/servidor.mjs --porta 4173', url: 'http://localhost:4173/simulator/index.html', reuseExistingServer: true },
  ],
});
