import { Page } from '@playwright/test';
import { openRoute } from '../support/nav';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await openRoute(this.page, '/auth/login');
  }

  async login(email: string, password: string) {
    await this.page.getByTestId('email').fill(email);
    await this.page.getByTestId('password').fill(password);
    await this.page.getByTestId('login-submit').click();
  }
}
