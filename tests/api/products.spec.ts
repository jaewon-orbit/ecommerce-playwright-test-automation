import { test, expect } from '@playwright/test';
import { API_URL } from '../../support/env';
import { getAllPages, Product } from '../../support/api';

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

test('TC-052 API product detail matches the list entry', async ({ request }) => {
  const list = await (await request.get(`${API_URL}/products`)).json();
  const first: Product = list.data[0];

  const res = await request.get(`${API_URL}/products/${first.id}`);
  expect(res.status()).toBe(200);
  const detail: Product = await res.json();
  expect(detail.id).toBe(first.id);
  expect(detail.name).toBe(first.name);
  expect(detail.price).toBe(first.price);
});

// Product ids are ULIDs on sprint5 and numbers on sprint5-with-bugs, so the
// unknown id uses the id format of the build under test.
test('TC-053 API unknown product id returns 404', async ({ request }) => {
  const list = await (await request.get(`${API_URL}/products`)).json();
  const sample = String(list.data[0].id);
  const unknown = /^\d+$/.test(sample) ? '999999999' : '01JZZZZZZZZZZZZZZZZZZZZZZZ';
  test.info().annotations.push({ type: 'unknown id', description: unknown });

  const res = await request.get(`${API_URL}/products/${unknown}`);
  expect(res.status()).toBe(404);
});

// Expected result: every product whose name contains "ham", read from the full list.
test('TC-054 API search by name returns the matching products', async ({ request }) => {
  const all = await getAllPages<Product>(request, '/products');
  const expected = all.filter(p => p.name.toLowerCase().includes('ham')).map(p => p.id).sort();
  expect(expected.length).toBeGreaterThan(0);

  const found = await getAllPages<Product>(request, '/products/search?q=ham');
  expect(found.map(p => p.id).sort()).toEqual(expected);
});

test('TC-055 API category and brand filters combine with AND', async ({ request }) => {
  const tree = await (await request.get(`${API_URL}/categories/tree`)).json();
  const subs: { id: string; name: string }[] = tree.flatMap((c: { sub_categories?: unknown[] }) => c.sub_categories ?? []);
  const hammer = subs.find(c => c.name === 'Hammer');
  const brands: { id: string; name: string }[] = await (await request.get(`${API_URL}/brands`)).json();
  const brand = brands.find(b => b.name === 'ForgeFlex Tools');
  expect(hammer, 'Hammer category in seed data').toBeTruthy();
  expect(brand, 'ForgeFlex Tools brand in seed data').toBeTruthy();

  const byCategory = await getAllPages<Product>(request, `/products?by_category=${hammer!.id}`);
  const expected = byCategory.filter(p => p.brand?.id === brand!.id).map(p => p.id).sort();

  const both = await getAllPages<Product>(request, `/products?by_category=${hammer!.id}&by_brand=${brand!.id}`);
  expect(both.length).toBeGreaterThan(0);
  for (const p of both) {
    expect(p.category?.id, p.name).toBe(hammer!.id);
    expect(p.brand?.id, p.name).toBe(brand!.id);
  }
  expect(both.map(p => p.id).sort()).toEqual(expected);
});

test('TC-056 API sort by price ascending', async ({ request }) => {
  const res = await request.get(`${API_URL}/products?sort=price,asc`);
  expect(res.status()).toBe(200);
  const prices: number[] = (await res.json()).data.map((p: Product) => p.price);
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});
