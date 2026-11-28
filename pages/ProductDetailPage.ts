import { Locator, Page } from '@playwright/test';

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
    await this.page.goto(`/product/${productId}`);
    await this.page.getByTestId('add-to-cart').waitFor();
  }

  async setQuantity(value: string) {
    await this.quantity.fill(value);
    await this.quantity.press('Tab');
  }

  async addToCart() {
    await this.page.getByTestId('add-to-cart').click();
  }

  async addToFavorites() {
    await this.page.getByTestId('add-to-favorites').click();
  }
}
