import { test, expect, Page, APIRequestContext } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { ProductDetailPage } from '../../pages/ProductDetailPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { CUSTOMER } from '../../support/env';
import { productByName } from '../../support/catalog';

const PRODUCT = 'Combination Pliers';

async function loginAsCustomer(page: Page) {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(CUSTOMER.email, CUSTOMER.password);
  await expect(page).toHaveURL(/\/account\/?$/);
}

async function addOneProduct(page: Page, request: APIRequestContext) {
  const product = await productByName(request, PRODUCT);
  const detail = new ProductDetailPage(page);
  await detail.goto(product.id);
  await detail.addToCart();
  await expect(page.getByText('Product added to shopping cart.').first()).toBeVisible();
}

async function toAddressStep(page: Page, request: APIRequestContext) {
  await loginAsCustomer(page);
  await addOneProduct(page, request);
  const checkout = new CheckoutPage(page);
  await checkout.startCheckout();
  await checkout.continueAsLoggedIn();
  return checkout;
}

test('TC-031 logged-out checkout asks to sign in', async ({ page, request }) => {
  await addOneProduct(page, request);
  const checkout = new CheckoutPage(page);
  await checkout.startCheckout();

  await expect(page.getByTestId('email')).toBeVisible();
  await expect(page.getByTestId('password')).toBeVisible();
  await expect(page.getByTestId('login-submit')).toBeVisible();
  await expect(page.getByText(/guest/i).first()).toBeVisible();
});

test('TC-033 proceed stays disabled while a required address field is empty', async ({ page, request }) => {
  const checkout = await toAddressStep(page, request);
  await checkout.fillAddress();
  await expect(checkout.proceedAddress).toBeEnabled();

  for (const name of ['street', 'house_number', 'city', 'state', 'postal_code']) {
    const field = checkout.field(name);
    const value = await field.inputValue();
    await field.fill('');
    await expect(checkout.proceedAddress, `${name} empty`).toBeDisabled();
    await field.fill(value);
    await expect(checkout.proceedAddress, `${name} filled again`).toBeEnabled();
  }
});

test('TC-036 past card expiry date is rejected', async ({ page, request }) => {
  const checkout = await toAddressStep(page, request);
  await checkout.fillAddress();
  await checkout.toPayment();

  await checkout.selectPayment('Credit Card');
  await checkout.field('credit_card_number').fill('4111-1111-1111-1111');
  await checkout.field('cvv').fill('123');
  await checkout.field('card_holder_name').fill('Jane Doe');
  await checkout.field('expiration_date').fill('01/2020');
  await checkout.field('expiration_date').press('Tab');

  await expect(page.getByText('Expiration date must be in the future.')).toBeVisible();
  await expect(checkout.finish).toBeDisabled();
});

// The two click flow is observed on sprint5 (open question 2).
test('TC-037 placing an order shows the invoice number and clears the cart', async ({ page, request }) => {
  const checkout = await toAddressStep(page, request);
  await checkout.fillAddress();
  await checkout.toPayment();

  await checkout.selectPayment('Cash on Delivery');
  await checkout.finish.click();
  await expect(page.getByText('Payment was successful')).toBeVisible();
  const invoice = page.waitForResponse(r => r.url().endsWith('/invoices') && r.request().method() === 'POST');
  await checkout.finish.click();
  const res = await invoice;
  // sprint5 returned 201. The API documentation lists 200.
  expect(res.ok(), await res.text()).toBe(true);
  await expect(page.getByText(/invoice number is INV-\d+/)).toBeVisible();

  // The cart is cleared: the cart icon in the menu no longer shows a quantity.
  await expect(page.getByTestId('cart-quantity')).toHaveCount(0);
});
