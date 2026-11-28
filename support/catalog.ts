import { APIRequestContext, expect } from '@playwright/test';
import { API_URL } from './env';
import { getAllPages, Product } from './api';

// Looks up products through the API so UI tests can use ids and prices
// from the build under test instead of fixed values.
export async function productByName(request: APIRequestContext, name: string): Promise<Product> {
  const found = await getAllPages<Product>(request, `/products/search?q=${encodeURIComponent(name)}`);
  const product = found.find(p => p.name === name);
  expect(product, `${name} in seed data`).toBeTruthy();
  return product!;
}

export async function firstRental(request: APIRequestContext): Promise<Product> {
  const res = await request.get(`${API_URL}/products?is_rental=true`);
  expect(res.status()).toBe(200);
  const rentals: Product[] = (await res.json()).data;
  expect(rentals.length, 'at least one rental product').toBeGreaterThan(0);
  return rentals[0];
}

export function toCents(text: string): number {
  return Math.round(parseFloat(text.replace(/[^0-9.]/g, '')) * 100);
}
