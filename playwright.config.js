// @ts-check
const fs = require('fs');
const { defineConfig, devices } = require('@playwright/test');

const BRAVE_CANDIDATES = [
  '/usr/bin/brave-browser',
  '/usr/bin/brave-browser-stable',
  '/opt/brave.com/brave/brave',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
  'C:\\Program Files (x86)\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
];
const bravePath = BRAVE_CANDIDATES.find((p) => fs.existsSync(p));
module.exports = defineConfig({
  testDir: './tests',
  timeout: 60 * 1000,
  expect: { timeout: 10000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: 'https://www.demoblaze.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15000,
    navigationTimeout: 30000,
    locale: 'en-US',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: undefined },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    ...(bravePath
      ? [
          {
            name: 'brave',
            use: {
              ...devices['Desktop Chrome'],
              launchOptions: {
                executablePath: bravePath,
                args: process.platform === 'linux' ? ['--no-sandbox'] : [],
              },
            },
          },
        ]
      : []),
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],
});
