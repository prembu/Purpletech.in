import { defineConfig, devices } from '@playwright/test'

/** Runs the finished site from `dist` with its real back end, in the Chrome that is installed on this computer. */
export default defineConfig({
  testDir: 'tests/browser',
  outputDir: 'test-results',
  // The home page draws in 3D, which is slow on computers without a graphics card.
  timeout: 90_000,
  workers: 2,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4300', channel: 'chrome' },
  projects: [
    { name: 'computer', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: [
    { command: 'node tests/api-server.mjs 8090', url: 'http://127.0.0.1:8090/ready.txt' },
    { command: 'npx vite preview --port 4300 --strictPort', url: 'http://localhost:4300', env: { API_PORT: '8090' } },
  ],
})
