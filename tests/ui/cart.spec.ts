import { test, expect, Page, APIRequestContext } from '@playwright/test';
import { ProductDetailPage } from '../../pages/ProductDetailPage';
import { CartPage } from '../../pages/CartPage';
import { productByName, firstRental, toCents } from '../../support/catalog';
import { Product } from '../../support/api';

const PRODUCT = 'Combination Pliers';

async function addToCart(page: Page, product: Product) {
  const detail = new ProductDetailPage(page);
  await detail.goto(product.id);
  await detail.addToCart();
  await expect(page.getByText('Product added to shopping cart.').first()).toBeVisible();
}

async function pliersAndRental(page: Page, request: APIRequestContext) {
  const pliers = await productByName(request, PRODUCT);
  const rental = await firstRental(request);
  await addToCart(page, pliers);
  await addToCart(page, rental);
  const cart = new CartPage(page);
  await cart.goto();
  await expect(cart.rows).toHaveCount(2);
  return { pliers, rental, cart };
}

test('TC-025 changing the quantity in the cart recalculates the totals', async ({ page, request }) => {
  const pliers = await productByName(request, PRODUCT);
  await addToCart(page, pliers);
  const cart = new CartPage(page);
  await cart.goto();

  await cart.setQuantity(PRODUCT, '3');
  const expected = Math.round(pliers.price * 100) * 3;
  await expect(page.getByText('Product quantity updated.')).toBeVisible();
  await expect.poll(async () => toCents(await cart.linePrice(PRODUCT).innerText())).toBe(expected);
  await expect.poll(async () => toCents(await cart.total.innerText())).toBe(expected);
});

// Expected text is observed on sprint5. The spec says "Your shopping cart is empty".
test('TC-027 empty cart shows a message', async ({ page, request }) => {
  const pliers = await productByName(request, PRODUCT);
  await addToCart(page, pliers);
  const cart = new CartPage(page);
  await cart.goto();
  await expect(cart.rows).toHaveCount(1);

  await cart.remove(PRODUCT);
  await expect(page.getByText('The cart is empty. Nothing to display.')).toBeVisible();
});

test('TC-028 rental and non-rental items together get 15% off', async ({ page, request }) => {
  const { pliers, rental, cart } = await pliersAndRental(page, request);
  const expectedSubtotal = Math.round(pliers.price * 100) + Math.round(rental.price * 100);
  const expectedDiscount = Math.round(expectedSubtotal * 15 / 100);

  await expect.poll(async () => toCents(await cart.subtotal.innerText())).toBe(expectedSubtotal);
  await expect(cart.discount).toBeVisible();
  expect(toCents(await cart.discount.innerText())).toBe(expectedDiscount);
  expect(toCents(await cart.total.innerText())).toBe(expectedSubtotal - expectedDiscount);
});

test('TC-029 removing the rental item removes the discount', async ({ page, request }) => {
  const { pliers, rental, cart } = await pliersAndRental(page, request);
  await expect(cart.discount).toBeVisible();

  await cart.remove(rental.name);
  await expect(cart.rows).toHaveCount(1);
  await expect(cart.discount).toHaveCount(0);
  await expect.poll(async () => toCents(await cart.total.innerText())).toBe(Math.round(pliers.price * 100));
});
