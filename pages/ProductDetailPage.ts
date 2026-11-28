import { expect, Locator, Page } from '@playwright/test';
import { openRoute } from '../support/nav';

export class ProductDetailPage {
  readonly quantity: Locator;
  readonly increase: Locator;
  readonly decrease: Locator;
  readonly unitPrice: Locator;
  readonly rentalTotal: Locator;
  readonly hoursSlider: Locator;
  readonly cartQuantity: Locator;

  constructor(private readonly page: Page) {
    this.quantity = page.getByTestId('quantity');
    this.increase = page.getByTestId('increase-quantity');
    this.decrease = page.getByTestId('decrease-quantity');
    this.unitPrice = page.getByTestId('unit-price');
    this.rentalTotal = page.locator('#total-price');
    this.hoursSlider = page.locator('[role="slider"]');
    this.cartQuantity = page.getByTestId('cart-quantity');
  }

  async goto(productId: string) {
    await openRoute(this.page, `/product/${productId}`);
    await this.page.getByTestId('add-to-cart').waitFor();
  }

  async setQuantity(value: string) {
    await this.quantity.fill(value);
    await this.quantity.press('Tab');
  }

  async addToCart() {
    await this.page.getByTestId('add-to-cart').click();
  }

  // Adds the product and waits until the cart badge in the menu changes.
  // Tests that only need a filled cart use this, so the confirmation message
  // is checked in TC-020 alone and does not block the cart and checkout tests.
  async addToCartAndWait() {
    const before = (await this.cartQuantity.count()) ? (await this.cartQuantity.innerText()).trim() : '';
    await this.addToCart();
    await expect(this.cartQuantity).toBeVisible();
    await expect(this.cartQuantity).not.toHaveText(before);
  }

  async addToFavorites() {
    await this.page.getByTestId('add-to-favorites').click();
  }
}
