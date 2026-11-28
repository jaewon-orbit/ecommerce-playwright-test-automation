import { test, expect } from '@playwright/test';
import { API_URL } from '../../support/env';
import { customerToken } from '../../support/api';

test('TC-061 API invoices need authentication', async ({ request }) => {
  const anonymous = await request.get(`${API_URL}/invoices`);
  expect(anonymous.status()).toBe(401);

  const token = await customerToken(request);
  const res = await request.get(`${API_URL}/invoices`, { headers: { Authorization: `Bearer ${token}` } });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(Array.isArray(body.data)).toBeTruthy();
});
