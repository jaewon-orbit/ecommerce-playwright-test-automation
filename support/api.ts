import { APIRequestContext, expect } from '@playwright/test';
import { API_URL, CUSTOMER } from './env';

export interface Product {
  id: string;
  name: string;
  price: number;
  brand?: { id: string; name: string };
  category?: { id: string; name: string };
}

export interface Page<T> {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  data: T[];
}

export async function login(request: APIRequestContext, email = CUSTOMER.email, password = CUSTOMER.password) {
  return request.post(`${API_URL}/users/login`, { data: { email, password } });
}

export async function customerToken(request: APIRequestContext): Promise<string> {
  const res = await login(request);
  expect(res.status()).toBe(200);
  return (await res.json()).access_token;
}

// Reads every page of a paginated endpoint. Used to compute expected values
// from the data instead of hard coding counts that differ between builds.
export async function getAllPages<T>(request: APIRequestContext, path: string): Promise<T[]> {
  const items: T[] = [];
  const sep = path.includes('?') ? '&' : '?';
  for (let page = 1; ; page++) {
    const res = await request.get(`${API_URL}${path}${sep}page=${page}`);
    expect(res.status(), `${path} page ${page}`).toBe(200);
    const body: Page<T> = await res.json();
    items.push(...body.data);
    if (page >= body.last_page) break;
  }
  return items;
}

export function newUser() {
  const id = `${Date.now()}${Math.floor(Math.random() * 1e6)}`;
  return {
    first_name: 'Test',
    last_name: 'User',
    email: `qa${id}@example.com`,
    password: 'Qa-test-2026!',
    dob: '1990-01-01',
    phone: '0612345678',
    address: {
      street: 'Test street',
      house_number: '1',
      city: 'Testcity',
      state: 'Teststate',
      country: 'Netherlands',
      postal_code: '1234AB',
    },
  };
}

// sprint5 takes the address as an object. sprint5-with-bugs runs an older API
// that takes address, city, state, country and postcode as separate text
// fields and answers 422 to the object. The same user is then sent in that shape.
export async function register(request: APIRequestContext, user: ReturnType<typeof newUser>) {
  const res = await request.post(`${API_URL}/users/register`, { data: user });
  if (res.status() !== 422 || !/address field must be a string/i.test(await res.text())) return res;
  const { address, ...rest } = user;
  return request.post(`${API_URL}/users/register`, {
    data: {
      ...rest,
      address: `${address.street} ${address.house_number}`,
      city: address.city,
      state: address.state,
      country: address.country,
      postcode: address.postal_code,
    },
  });
}
