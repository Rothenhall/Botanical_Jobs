import { defineConfig, devices } from "@playwright/test";

const port = 3210;

/** Opens the demo version in a real browser and uses it, on a desktop and on a phone. `npm run test:screens` */
export default defineConfig({
  testDir: "tests/screens",
  fullyParallel: true,
  workers: 3,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "line",
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: { command: `npx next start -p ${port}`, port, reuseExistingServer: !process.env.CI },
});
