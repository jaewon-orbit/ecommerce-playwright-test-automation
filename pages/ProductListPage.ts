import { Locator, Page, Response } from '@playwright/test';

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
    await this.page.goto('/');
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

  async nextPage() {
    const list = this.waitForList();
    await this.page.getByTestId('pagination-next').click();
    await list;
  }

  async checkCategory(id: string) {
    const list = this.waitForList();
    await this.page.getByTestId(`category-${id}`).check();
    await list;
  }

  async checkBrand(id: string) {
    const list = this.waitForList();
    await this.page.getByTestId(`brand-${id}`).check();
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
