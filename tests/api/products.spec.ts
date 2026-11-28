import { test, expect } from '@playwright/test';
import { API_URL } from '../../support/env';

// The expected total depends on the seed data, so the test checks that the
// pagination fields are consistent with each other instead of a fixed count.
test('TC-051 API product list is paginated', async ({ request }) => {
  const res = await request.get(`${API_URL}/products`);
  expect(res.status()).toBe(200);

  const body = await res.json();
  expect(Array.isArray(body.data)).toBeTruthy();
  expect(body.data.length).toBeGreaterThan(0);
  expect(body.current_page).toBe(1);
  expect(body.total).toBeGreaterThan(0);
  expect(body.data.length).toBeLessThanOrEqual(body.per_page);
  expect(body.last_page).toBe(Math.ceil(body.total / body.per_page));
});
