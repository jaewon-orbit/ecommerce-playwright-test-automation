import { test, expect } from '@playwright/test';
import { ProductDetailPage } from '../../pages/ProductDetailPage';
import { productByName, firstRental, toCents } from '../../support/catalog';

const PRODUCT = 'Combination Pliers';

test('TC-016 plus and minus change the quantity by 1', async ({ page, request }) => {
  const product = await productByName(request, PRODUCT);
  const detail = new ProductDetailPage(page);
  await detail.goto(product.id);

  await expect(detail.quantity).toHaveValue('1');
  await detail.increase.click();
  await expect(detail.quantity).toHaveValue('2');
  await detail.decrease.click();
  await expect(detail.quantity).toHaveValue('1');
  await detail.decrease.click();
  await expect(detail.quantity).toHaveValue('1');
});

test('TC-017 typed quantity below 1 becomes 1', async ({ page, request }) => {
  const product = await productByName(request, PRODUCT);
  const detail = new ProductDetailPage(page);
  await detail.goto(product.id);

  await detail.setQuantity('0');
  await expect(detail.quantity).toHaveValue('1');
  await detail.setQuantity('-1');
  await expect(detail.quantity).toHaveValue('1');
});

// Expected 99 and the limit message are observed on sprint5. The spec says 999,999,999 (open question 1).
test('TC-018 typed quantity above the limit is clamped', async ({ page, request }) => {
  const product = await productByName(request, PRODUCT);
  const detail = new ProductDetailPage(page);
  await detail.goto(product.id);

  await detail.setQuantity('1000000000');
  await expect(detail.quantity).toHaveValue('99');
  await expect(page.getByText('You can order at most 99 of this product.')).toBeVisible();
});

test('TC-020 add to cart shows a confirmation', async ({ page, request }) => {
  const product = await productByName(request, PRODUCT);
  const detail = new ProductDetailPage(page);
  await detail.goto(product.id);

  await detail.addToCart();
  await expect(page.getByText('Product added to shopping cart.')).toBeVisible();
  await expect(detail.cartQuantity).toHaveText('1');
});

test('TC-021 add to favorites while logged out is refused', async ({ page, request }) => {
  const product = await productByName(request, PRODUCT);
  const detail = new ProductDetailPage(page);
  await detail.goto(product.id);

  await detail.addToFavorites();
  await expect(page.getByText('Unauthorized, can not add product to your favorite list.')).toBeVisible();
});

test('TC-023 rental total is hourly rate times hours', async ({ page, request }) => {
  const rental = await firstRental(request);
  const detail = new ProductDetailPage(page);
  await detail.goto(rental.id);

  const unit = toCents(await detail.unitPrice.innerText());
  expect(unit).toBe(Math.round(rental.price * 100));

  const handle = detail.hoursSlider.first();
  await expect(handle).toHaveAttribute('aria-valuenow', '1');
  await handle.focus();
  for (let i = 0; i < 3; i++) await handle.press('ArrowRight');
  await expect(handle).toHaveAttribute('aria-valuenow', '4');

  await expect.poll(async () => toCents(await detail.rentalTotal.innerText())).toBe(unit * 4);
});
