import { test, expect } from '@playwright/test';
import { API_URL } from '../../support/env';
import { getAllPages, Product } from '../../support/api';

test('TC-062 API add an item to a cart and update its quantity', async ({ request }) => {
  const found = await getAllPages<Product>(request, '/products/search?q=Combination%20Pliers');
  const pliers = found.find(p => p.name === 'Combination Pliers');
  expect(pliers, 'Combination Pliers in seed data').toBeTruthy();

  const created = await request.post(`${API_URL}/carts`);
  expect(created.status()).toBe(201);
  const cartId: string = (await created.json()).id;

  const add = await request.post(`${API_URL}/carts/${cartId}`, { data: { product_id: pliers!.id, quantity: 1 } });
  expect(add.status(), await add.text()).toBe(200);

  const update = await request.put(`${API_URL}/carts/${cartId}/product/quantity`, { data: { product_id: pliers!.id, quantity: 3 } });
  expect(update.status(), await update.text()).toBe(200);

  const res = await request.get(`${API_URL}/carts/${cartId}`);
  expect(res.status()).toBe(200);
  const body = await res.json();
  const items: { product_id: string; quantity: number }[] = body.cart_items ?? [];
  const line = items.find(i => i.product_id === pliers!.id);
  expect(line, JSON.stringify(body).slice(0, 500)).toBeTruthy();
  expect(line!.quantity).toBe(3);
  expect(items.length).toBe(1);
});
