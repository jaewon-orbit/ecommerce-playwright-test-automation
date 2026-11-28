import { expect, Locator, Page } from '@playwright/test';
import { openRoute } from '../support/nav';

export class CheckoutPage {
  readonly proceedAddress: Locator;
  readonly paymentMethod: Locator;
  readonly finish: Locator;

  constructor(private readonly page: Page) {
    this.proceedAddress = page.getByTestId('proceed-3');
    this.paymentMethod = page.getByTestId('payment-method');
    this.finish = page.getByTestId('finish');
  }

  // Cart step to sign in step.
  async startCheckout() {
    await openRoute(this.page, '/checkout');
    await this.page.getByTestId('proceed-1').click();
  }

  // Sign in step to billing address step, for a user who is already logged in.
  async continueAsLoggedIn() {
    await this.page.getByTestId('proceed-2').click();
    await this.page.getByTestId('street').waitFor();
  }

  field(name: string): Locator {
    return this.page.getByTestId(name);
  }

  // The API accepts a billing address only when it matches the app's own
  // postcode lookup (HTTP 422 otherwise). Country, postal code and house number
  // are entered and the app fills street, city and state, as for a user.
  async fillAddress() {
    const lookup = this.page.waitForResponse(r => r.url().includes('/postcode-lookup') && r.url().includes('house_number=1') && r.status() === 200);
    await this.field('country').selectOption('NL');
    await this.field('postal_code').fill('1012AB');
    await this.field('house_number').fill('1');
    const address = await (await lookup).json();
    await expect(this.field('city')).toHaveValue(address.city);
    await expect(this.field('state')).toHaveValue(address.state);
  }

  async toPayment() {
    await this.proceedAddress.click();
    await this.paymentMethod.waitFor();
  }

  async selectPayment(label: string) {
    await this.paymentMethod.selectOption({ label });
  }
}
