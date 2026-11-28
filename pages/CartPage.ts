import { Locator, Page } from '@playwright/test';
import { openRoute } from '../support/nav';

export class CartPage {
  readonly rows: Locator;
  readonly subtotal: Locator;
  readonly discount: Locator;
  readonly total: Locator;

  constructor(private readonly page: Page) {
    // Summary rows (subtotal, discount) are in the same table body, so only rows
    // with a line price are product rows.
    this.rows = page.locator('table tbody tr').filter({ has: page.getByTestId('line-price') });
    this.subtotal = page.getByTestId('cart-subtotal');
    this.discount = page.getByTestId('cart-discount');
    this.total = page.getByTestId('cart-total');
  }

  async goto() {
    await openRoute(this.page, '/checkout');
  }

  row(productName: string): Locator {
    return this.rows.filter({ hasText: productName });
  }

  async setQuantity(productName: string, value: string) {
    const input = this.row(productName).getByTestId('product-quantity');
    await input.fill(value);
    await input.press('Tab');
  }

  linePrice(productName: string): Locator {
    return this.row(productName).getByTestId('line-price');
  }

  // The delete button has no data-test attribute (step 9 tour), so the class is used.
  async remove(productName: string) {
    await this.row(productName).locator('.btn-danger').click();
  }
}
