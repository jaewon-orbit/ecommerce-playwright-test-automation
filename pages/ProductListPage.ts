import { expect, Locator, Page, Response } from '@playwright/test';
import { openRoute } from '../support/nav';

export class ProductListPage {
  readonly names: Locator;
  readonly prices: Locator;
  readonly cards: Locator;
  readonly sliders: Locator;

  constructor(private readonly page: Page) {
    this.names = page.getByTestId('product-name');
    this.prices = page.getByTestId('product-price');
    // A card is an element with a product-* test id that contains a product name.
    // This works for both ULID ids (sprint5) and numeric ids (sprint5-with-bugs).
    this.cards = page.locator('[data-test^="product-"]').filter({ has: page.getByTestId('product-name') });
    this.sliders = page.locator('[role="slider"]');
  }

  async goto() {
    await openRoute(this.page, '/');
    await this.names.first().waitFor();
  }

  // Resolves when the next product list response arrives.
  waitForList(): Promise<Response> {
    return this.page.waitForResponse(r =>
      r.url().includes('/products') && r.request().method() !== 'OPTIONS' && r.status() === 200);
  }

  async search(query: string) {
    await this.page.getByTestId('search-query').fill(query);
    await this.page.getByTestId('search-submit').click();
  }

  async nameTexts(): Promise<string[]> {
    return (await this.names.allTextContents()).map(t => t.trim());
  }

  async priceValues(): Promise<number[]> {
    return (await this.prices.allTextContents()).map(t => parseFloat(t.replace(/[^0-9.]/g, '')));
  }

  // sprint5 has a data-test attribute on the next button. sprint5-with-bugs
  // has none, so the pagination class is the fallback.
  async nextPage() {
    const list = this.waitForList();
    await this.page.getByTestId('pagination-next').or(this.page.locator('li.pagination-next a')).first().click();
    await list;
  }

  // A missing checkbox fails here with its test id instead of a test timeout.
  async checkCategory(id: string) {
    const box = this.page.getByTestId(`category-${id}`);
    await expect(box, `category-${id} checkbox`).toBeVisible();
    const list = this.waitForList();
    await box.check();
    await list;
  }

  async checkBrand(id: string) {
    const box = this.page.getByTestId(`brand-${id}`);
    await expect(box, `brand-${id} checkbox`).toBeVisible();
    const list = this.waitForList();
    await box.check();
    await list;
  }

  // Selects the sort option whose label matches the pattern and returns its label.
  async sortBy(label: RegExp): Promise<string> {
    const select = this.page.getByTestId('sort');
    const options = await select.locator('option').evaluateAll(els =>
      els.map(e => ({ value: (e as HTMLOptionElement).value, text: (e.textContent ?? '').trim() })));
    const option = options.find(o => label.test(o.text));
    if (!option) throw new Error(`No sort option matches ${label}. Options: ${options.map(o => o.text).join(' | ')}`);
    const list = this.waitForList();
    await select.selectOption(option.value);
    await list;
    return option.text;
  }
}
