import { test, expect } from '@playwright/test';
import { API_URL, CUSTOMER } from '../../support/env';
import { login, newUser } from '../../support/api';

test('TC-057 API login with valid credentials returns a token', async ({ request }) => {
  const res = await login(request);
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(typeof body.access_token).toBe('string');
  expect(body.access_token.length).toBeGreaterThan(0);
  expect(String(body.token_type).toLowerCase()).toBe('bearer');
});

// Uses the seeded account once per run. Do not repeat this test (lockout after 3 attempts).
test('TC-058 API login with a wrong password returns 401', async ({ request }) => {
  const res = await login(request, CUSTOMER.email, 'wrong-password');
  expect(res.status()).toBe(401);
});

test('TC-059 API three failed logins lock a new customer account', async ({ request }) => {
  const user = newUser();
  const reg = await request.post(`${API_URL}/users/register`, { data: user });
  expect(reg.status(), await reg.text()).toBe(201);

  const failed: number[] = [];
  for (let i = 0; i < 3; i++) {
    failed.push((await login(request, user.email, 'wrong-password')).status());
  }
  const after = (await login(request, user.email, user.password)).status();
  test.info().annotations.push({ type: 'statuses', description: `wrong x3: ${failed.join(',')}, correct: ${after}` });
  console.log(`TC-059 wrong x3: ${failed.join(',')}, correct: ${after}`);

  expect(after).toBe(423);
});

// Expected 409 comes from the API documentation (DuplicateConflictResponse)
// and was observed on sprint5.
test('TC-060 API a registered email cannot be used again', async ({ request }) => {
  const user = newUser();
  const first = await request.post(`${API_URL}/users/register`, { data: user });
  expect(first.status(), await first.text()).toBe(201);

  const second = await request.post(`${API_URL}/users/register`, { data: user });
  const text = await second.text();
  test.info().annotations.push({ type: 'second response', description: `${second.status()} ${text.slice(0, 200)}` });
  console.log(`TC-060 second register: ${second.status()} ${text.slice(0, 200)}`);

  expect(second.status()).toBe(409);
  expect(text).not.toContain(user.password);
});
