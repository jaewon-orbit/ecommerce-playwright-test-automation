import { Page } from '@playwright/test';

// sprint5 uses path routes (/auth/login). sprint5-with-bugs uses hash routes
// (/#/auth/login), and a direct path there lands on the home page. The home
// page is opened once per worker to find out which one the build uses.
let hashRoutes: boolean | undefined;

export async function usesHashRoutes(page: Page): Promise<boolean> {
  if (hashRoutes === undefined) {
    await page.goto('/');
    await page.getByTestId('product-name').first().waitFor();
    hashRoutes = new URL(page.url()).hash.startsWith('#/');
  }
  return hashRoutes;
}

// Opens an app route such as '/contact' in the routing style of the build under test.
export async function openRoute(page: Page, path: string) {
  const hash = await usesHashRoutes(page);
  await page.goto(hash ? `/#${path}` : path);
}
