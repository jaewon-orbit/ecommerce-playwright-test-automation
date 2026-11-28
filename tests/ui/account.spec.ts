import { test, expect, APIRequestContext } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { ProductDetailPage } from '../../pages/ProductDetailPage';
import { API_URL, ADMIN, CUSTOMER } from '../../support/env';
import { customerToken, Product } from '../../support/api';

test('TC-041 admin login goes to the admin dashboard', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(ADMIN.email, ADMIN.password);
  await expect(page).toHaveURL(/\/admin\/dashboard\/?$/);
});

// Uses the seeded account once per run. Do not repeat this test (lockout after 3 attempts).
test('TC-042 wrong password shows an error', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(CUSTOMER.email, 'wrong-password');
  await expect(page.getByText('Invalid email or password')).toBeVisible();
  await expect(page).not.toHaveURL(/\/account/);
});

async function favorites(request: APIRequestContext, token: string): Promise<{ id: string; product_id: string }[]> {
  const res = await request.get(`${API_URL}/favorites`, { headers: { Authorization: `Bearer ${token}` } });
  expect(res.status()).toBe(200);
  return res.json();
}

test('TC-022 adding the same favorite twice is refused', async ({ page, request }) => {
  const token = await customerToken(request);
  const existing = (await favorites(request, token)).map(f => f.product_id);
  const list: Product[] = (await (await request.get(`${API_URL}/products`)).json()).data;
  const product = list.find(p => !existing.includes(p.id));
  expect(product, 'a product that is not a favorite yet').toBeTruthy();

  try {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(CUSTOMER.email, CUSTOMER.password);
    await expect(page).toHaveURL(/\/account\/?$/);

    const detail = new ProductDetailPage(page);
    await detail.goto(product!.id);
    await detail.addToFavorites();
    await expect.poll(async () => (await favorites(request, token)).some(f => f.product_id === product!.id)).toBe(true);
    await detail.addToFavorites();
    await expect(page.getByText('Product already in your favorites list.')).toBeVisible();
  } finally {
    // Restore the seed state for the next run.
    for (const f of await favorites(request, token)) {
      if (f.product_id === product!.id) {
        await request.delete(`${API_URL}/favorites/${f.id}`, { headers: { Authorization: `Bearer ${token}` } });
      }
    }
  }
});
