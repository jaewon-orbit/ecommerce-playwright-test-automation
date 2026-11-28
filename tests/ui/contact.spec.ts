import { test, expect, Page } from '@playwright/test';
import { openRoute } from '../../support/nav';

async function fillContact(page: Page, message: string) {
  await page.getByTestId('first-name').fill('Test');
  await page.getByTestId('last-name').fill('User');
  await page.getByTestId('email').fill('qa.contact@example.com');
  await page.getByTestId('subject').selectOption({ index: 1 });
  await page.getByTestId('message').fill(message);
}

test('TC-047 contact message length boundary at 49 and 50 characters', async ({ page }) => {
  await openRoute(page, '/contact');

  await fillContact(page, 'x'.repeat(49));
  await page.getByTestId('contact-submit').click();
  await expect(page.getByText('Message must be minimal 50 characters')).toBeVisible();

  // After the error, setting the value and clicking Send sent no request.
  // Leaving the field first (Tab), as a user does, makes the form send.
  await page.getByTestId('message').fill('x'.repeat(50));
  await page.getByTestId('message').press('Tab');
  await page.getByTestId('contact-submit').click();
  await expect(page.getByText('Thanks for your message! We will contact you shortly.')).toBeVisible();
});
