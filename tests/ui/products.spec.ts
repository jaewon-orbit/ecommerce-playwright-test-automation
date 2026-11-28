import { test, expect, APIRequestContext } from '@playwright/test';
import { ProductListPage } from '../../pages/ProductListPage';
import { API_URL } from '../../support/env';

// Expected values are read from the API at run time, so the tests do not depend
// on the product data of one build. The UI shows products priced 1 to 100 by
// default (REQ-PROD-07), so list counts use the same price range.
const DEFAULT_RANGE = 'between=price,1,100';

async function apiJson(request: APIRequestContext, path: string) {
  const res = await request.get(`${API_URL}${path}`);
  expect(res.status(), path).toBe(200);
  return res.json();
}

async function categoryByName(request: APIRequestContext, name: string) {
  const tree: { id: string; name: string; sub_categories?: { id: string; name: string }[] }[] =
    await apiJson(request, '/categories/tree');
  const all = tree.flatMap(c => [c, ...(c.sub_categories ?? [])]);
  const found = all.find(c => c.name === name);
  expect(found, `${name} category in seed data`).toBeTruthy();
  return found!;
}

test('TC-001 home page shows a grid of product cards', async ({ page, request }) => {
  const { per_page } = await apiJson(request, `/products?${DEFAULT_RANGE}`);
  const list = new ProductListPage(page);
  await list.goto();

  await expect(list.cards).toHaveCount(per_page);
  for (const card of await list.cards.all()) {
    await expect(card.locator('img').first()).toBeVisible();
    await expect(card.getByTestId('product-name')).not.toHaveText('');
    await expect(card.getByTestId('product-price')).toHaveText(/\d+\.\d{2}/);
  }
});

test('TC-002 next page button shows the next set of products', async ({ page, request }) => {
  const { per_page, total } = await apiJson(request, `/products?${DEFAULT_RANGE}`);
  const list = new ProductListPage(page);
  await list.goto();
  const page1 = await list.nameTexts();

  await list.nextPage();
  await expect(list.names.first()).not.toHaveText(page1[0]);
  await expect(list.names).toHaveCount(Math.min(per_page, total - per_page));
  const page2 = await list.nameTexts();
  expect(page2.filter(n => page1.includes(n))).toEqual([]);
});

test('TC-003 search with 3 characters filters the product list', async ({ page, request }) => {
  const { per_page, total } = await apiJson(request, '/products/search?q=ham');
  const list = new ProductListPage(page);
  await list.goto();

  const searched = page.waitForRequest(r => r.url().includes('/products/search'));
  await list.search('ham');
  await searched;
  await expect(list.names).toHaveCount(Math.min(per_page, total));
  for (const name of await list.nameTexts()) expect(name.toLowerCase()).toContain('ham');
});

test('TC-004 search with 2 characters is not sent', async ({ page }) => {
  const list = new ProductListPage(page);
  await list.goto();
  const before = await list.nameTexts();

  const sent: string[] = [];
  page.on('request', r => { if (r.url().includes('/products/search')) sent.push(r.url()); });
  await list.search('ha');
  await page.waitForTimeout(1500);

  expect(sent).toEqual([]);
  expect(await list.nameTexts()).toEqual(before);
});

test('TC-005 search length boundary at 40 and 41 characters', async ({ page }) => {
  const list = new ProductListPage(page);
  await list.goto();

  const sent: string[] = [];
  page.on('request', r => { if (r.url().includes('/products/search')) sent.push(decodeURIComponent(r.url())); });

  await list.search('a'.repeat(40));
  await expect.poll(() => sent.length, { message: 'request for 40 characters' }).toBe(1);

  await list.search('b'.repeat(41));
  await page.waitForTimeout(1500);
  expect(sent.filter(u => u.includes('b'.repeat(41)))).toEqual([]);
  expect(sent.length).toBe(1);
});

test('TC-006 checking a parent category checks all its children', async ({ page, request }) => {
  const handTools = await categoryByName(request, 'Hand Tools') as { id: string; sub_categories?: { id: string }[] };
  const children = handTools.sub_categories ?? [];
  expect(children.length).toBeGreaterThan(0);

  const list = new ProductListPage(page);
  await list.goto();
  await list.checkCategory(handTools.id);

  await expect(page.getByTestId(`category-${handTools.id}`)).toBeChecked();
  for (const child of children) await expect(page.getByTestId(`category-${child.id}`)).toBeChecked();
});

test('TC-008 category and brand filters combine with AND', async ({ page, request }) => {
  const hammer = await categoryByName(request, 'Hammer');
  const brands: { id: string; name: string }[] = await apiJson(request, '/brands');
  const brand = brands.find(b => b.name === 'ForgeFlex Tools');
  expect(brand, 'ForgeFlex Tools brand in seed data').toBeTruthy();

  const byCategory = await apiJson(request, `/products?by_category=${hammer.id}&${DEFAULT_RANGE}`);
  const byBoth = await apiJson(request, `/products?by_category=${hammer.id}&by_brand=${brand!.id}&${DEFAULT_RANGE}`);
  expect(byBoth.total).toBeLessThan(byCategory.total);

  const list = new ProductListPage(page);
  await list.goto();
  await list.checkCategory(hammer.id);
  await expect(list.names).toHaveCount(Math.min(byCategory.per_page, byCategory.total));

  await list.checkBrand(brand!.id);
  await expect(list.names).toHaveCount(Math.min(byBoth.per_page, byBoth.total));
});

test('TC-009 sort by price low to high', async ({ page }) => {
  const list = new ProductListPage(page);
  await list.goto();
  const label = await list.sortBy(/price.*low.*high/i);
  test.info().annotations.push({ type: 'sort option', description: label });

  await expect.poll(async () => {
    const prices = await list.priceValues();
    return prices.length > 1 && prices.every((p, i) => i === 0 || prices[i - 1] <= p);
  }, { message: 'prices in ascending order' }).toBe(true);
});

test('TC-012 price slider default range', async ({ page, request }) => {
  const { per_page, total } = await apiJson(request, `/products?${DEFAULT_RANGE}`);
  const list = new ProductListPage(page);
  await list.goto();

  const now = (await list.sliders.evaluateAll(els => els.map(e => Number(e.getAttribute('aria-valuenow'))))).sort((a, b) => a - b);
  const max = await list.sliders.first().getAttribute('aria-valuemax');
  test.info().annotations.push({ type: 'slider', description: `values ${now.join(',')}, max ${max}` });
  expect(now).toEqual([1, 100]);
  expect(max).toBe('200');

  const seen: number[] = [];
  const pages = Math.ceil(total / per_page);
  for (let p = 1; p <= pages; p++) {
    if (p > 1) {
      const first = (await list.nameTexts())[0];
      await list.nextPage();
      await expect(list.names.first()).not.toHaveText(first);
    }
    seen.push(...await list.priceValues());
  }
  expect(seen.length).toBe(total);
  expect(seen.filter(p => p > 100 || p < 1)).toEqual([]);
});
