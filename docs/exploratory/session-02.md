# Exploratory session 02: cart and checkout

| Item | Value |
|---|---|
| Charter | Find where the cart, checkout and payment behave differently from sprint5 |
| Build | sprint5-with-bugs (angular-ui `1b44a10e9e0e`, laravel-api `4a4232405d53`) |
| Session | 2026-11-27 09:10 to 09:20. Automated browser walkthrough with Playwright (headed Google Chrome, key-by-key typing). Each item started in a new browser context with an empty cart and was run twice, except the order (run once) |
| Account | Seeded customer account. No wrong password was entered |
| Reference | Values observed on sprint5 (see [requirements-analysis.md](../requirements-analysis.md)) and [session 01](session-01.md) |

## 1. Session 01 candidates seen again

| ID | Result in this session |
|---|---|
| C-05 | Same. With an empty cart and quantity 1, Add to cart shows "Oeps, something went wrong." and the product is added. Reproduced 2/2 |
| C-06 | Same. The line total is $00.00 for quantity 1 and 3. The cart total is correct (14.15, then 42.45). Reproduced 2/2 |
| C-07 | Same. The delete button does not remove the product, also after a page reload. The cart cannot be emptied. Reproduced 2/2 |

## 2. New defect candidates

These are candidates, not confirmed defects. They are confirmed or rejected in Step 7.

| ID | Area | Observed on sprint5-with-bugs | sprint5 | Reproduced |
|---|---|---|---|---|
| C-11 | Cart | Changing the quantity shows no "Product quantity updated." message | Message shown | 2/2 |
| C-12 | Cart | A cart with Combination Pliers (14.15) and a 1 hour rental (136.50) shows no subtotal or discount line. The total is 150.65. With the 15% combination discount it would be 128.05 (calculated, assumption) | Discount line with 15% off | 2/2 |
| C-13 | Cart | The last two column headers of the cart table are both "Total" | One "Total" column header for the line total | Seen once |
| C-14 | Checkout | The postal code field is pre-filled with the text "missing value" | Postal code empty or the account value | 2/2 |
| C-15 | Payment | The payment method list has a sixth option "Errror 304 - Missing Payment Gateway" | Five methods | 2/2 |
| C-16 | Payment | The second Confirm click does not place the order. No invoice number is shown, the cart is not cleared and no new invoice appears in My invoices. After the click the user menu shows "User Data not found" | Second click shows an invoice number starting with INV- and clears the cart | 1/1 (run once to avoid duplicate orders) |

## 3. Differences that may come from an older UI version

These differ from sprint5, but they look like a different UI version rather than a planted defect (assumption). They are recorded so that test failures caused by them are not counted as defects.

| Area | sprint5 | sprint5-with-bugs |
|---|---|---|
| Checkout sign in step | Login and guest tabs | Login only, no guest option |
| Billing address fields | Street, house number, city, state, country, postal code | Address, city, state, country, postcode (no house number) |
| Billing address pre-fill | Street and city filled, country and postal code empty | Address, city and country filled, state empty |
| Payment fields | Different fields for each of the five methods | Account name and account number for every method. Credit Card has no expiry date field |

Effect on the test suite: TC-031 (guest tab), TC-033 (house number field), TC-035 (fields per payment method) and TC-036 (past expiry date) cannot pass on sprint5-with-bugs because the elements do not exist. In the comparison these are classified as "not applicable on this build", not as detected defects.

Corrected on 2026-11-28: the test case IDs in this paragraph were updated to match test-cases.csv.

## 4. Same as sprint5

- A logged-out checkout asks to sign in
- After signing in: "Hello Jane Doe, you are already logged in. You can proceed to checkout."
- Proceed on the address step is disabled while any field is empty and enabled when all are filled
- The first Confirm click shows "Payment was successful"
- Cart total for quantity 3 of a 14.15 item is 42.45

## 5. Other observations (not candidates yet)

- Invoice INV-2022000002 lists Open-end Spanners (Set) at 8.51, while the product list shows 38.51. A price change after the order would explain this (assumption)
- The carts created in this session still hold products because they cannot be deleted. The database is reseeded before the next run

## 6. Not covered

- Past expiry date validation (no expiry date field)
- Removing the rental item to check the discount line (delete does not work)
- Empty cart message (the cart cannot be emptied)
- Content of a new invoice (no order was created)
- Guest checkout (no guest option)
