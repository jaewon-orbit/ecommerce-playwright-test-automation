import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { CUSTOMER } from '../../support/env';

test('TC-040 customer login goes to the account page', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(CUSTOMER.email, CUSTOMER.password);
  await expect(page).toHaveURL(/\/account\/?$/);
});
