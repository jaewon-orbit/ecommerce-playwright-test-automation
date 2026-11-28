# Requirements Analysis: Toolshop sprint5

This document lists the requirements used as the baseline for testing, where each one comes from, what was observed on the build under test, and where the specification is unclear or does not match the build.

## 1. Baseline

| Item | Value |
|---|---|
| Toolshop repository commit | `ae7caecb811dd8952c09d997e69be7cb946ecd44` |
| Build under test | sprint5 (the reference build without intentional defects) |
| Image IDs | angular-ui `4d3afe2e32b4`, laravel-api `c7f7370d9184`, web `5bf7730fe077`, cron `ba83d46a90d5`, mariadb `1735b64c8e82` |
| Version shown in the UI footer | v6.0.0, built 2026-07-05 |
| Environment | macOS on Apple Silicon, Docker Desktop, Google Chrome, local only |

The images are tagged `latest`, so the image IDs above identify the exact build. Every result in this repository records them.

## 2. Sources

| ID | Source | Notes |
|---|---|---|
| S1 | `docs/user-stories/v5.md` in the Toolshop repository at the commit above | 24 features with acceptance criteria (AC). Quoted below as `v5 <Feature> ACn` |
| S2 | API documentation (OpenAPI, "Toolshop API" 5.0.0) served at `localhost:8091` | 88 operations |
| S3 | Walkthrough on 2026-11-23 | Automated browser walkthrough with Playwright (headless Chromium), about 25 minutes |
| S4 | Re-check on 2026-11-26 | Playwright with headed Google Chrome and key-by-key typing. The password strength check was also verified manually |
| S5 | API test run on 2026-11-28 | Playwright API tests in `tests/api` run against sprint5 (control run) |
| S6 | UI test runs and checks on 2026-11-28 | Playwright UI tests in `tests/ui` run against sprint5, browser and API checks with Playwright, and the register page source in the Toolshop repository (`sprint5/UI`) |

## 3. Requirements

Observed column:

- **Matches**: the build behaves as the source says
- **Differs**: the build behaves differently from the source
- **Not checked**: not observed yet. The reason is in the last column

Text marked "(assumption)" is not confirmed.

### 3.1 Product overview

| REQ ID | Requirement (in my words) | Source | Observed | Ambiguity / Assumption |
|---|---|---|---|---|
| REQ-PROD-01 | The home page shows a grid of product cards with image, name and price | S1 v5 Product Overview AC1 | Matches. 9 cards per page, 50 products, 5 pages | Page size is not specified |
| REQ-PROD-02 | Pagination controls change the page shown | S1 AC3 | Matches | Opening `/?page=N` directly does not change the page. Only the buttons do. Whether pages should be linkable is not specified |
| REQ-PROD-03 | Search accepts 3 to 40 characters and resets other filters | S1 AC4 | Matches for the length rule. With 2 or 45 characters no request is sent | What the user sees for a too short or too long query is not specified in v5 (v2 says a validation error is shown) |
| REQ-PROD-04 | Checking a parent category checks all its children, and unchecking all children unchecks the parent | S1 AC6 | Matches | None |
| REQ-PROD-05 | Category and brand filters combine with AND | S1 AC8 | Matches. Hammer (7) plus ForgeFlex Tools gives 6 | None |
| REQ-PROD-06 | Sorting offers Name A-Z, Name Z-A, Price High-Low, Price Low-High | S1 AC9 | Differs. All four work, and two extra options exist: CO2 Rating A-E and E-A | See section 4 |
| REQ-PROD-07 | The price slider defaults to 1 to 100 with a maximum of 200 | S1 AC10 | Matches | With the default range, products above 100 (the highest price is 178.20) are never shown until the user moves the slider. The spec does not say whether this is intended |
| REQ-PROD-08 | Moving the slider filters products by price | S1 AC11 | Not checked | The slider has no `data-test` attribute. Automation has to use `role="slider"` |
| REQ-PROD-09 | Discounted products show the original price struck through and the discounted price | S1 AC12 | Not checked | No discount was visible. 10 products are location offers, so a discount needs browser geolocation (assumption) |
| REQ-PROD-10 | Products without stock show "Out of stock" on the card | S1 AC13 | Matches | None |

### 3.2 Product detail and rentals

| REQ ID | Requirement (in my words) | Source | Observed | Ambiguity / Assumption |
|---|---|---|---|---|
| REQ-DET-01 | Plus and minus change the quantity by 1 and it never goes below 1 | S1 v5 Product Detail AC3 to AC6 | Matches. Typing 0 or -1 becomes 1 | None |
| REQ-DET-02 | A typed quantity is clamped between 1 and 999,999,999 | S1 AC7 | Differs. The field has `max=99`. Typing 1000000000 ends as 99 (S4) | Which limit is correct, 99 or 999,999,999? The build also shows "You can order at most 99 of this product.", which is not in the spec |
| REQ-DET-03 | Add to cart shows "Product added to shopping cart." | S1 AC8 | Matches | None |
| REQ-DET-04 | Add to Favorites while logged out shows "Unauthorized, can not add product to your favorite list." | S1 AC13 | Matches | The same click also showed the add to cart message in one screenshot. Not investigated |
| REQ-DET-05 | Adding a favorite twice shows "Product already in your favorites list." | S1 AC12 | Not checked | Planned for automation |
| REQ-RENT-01 | Rental products use a 1 to 10 hour slider and the total is hourly rate times hours | S1 v5 Product Detail AC10, Rental Products AC3 | Matches. 136.50 per hour, 4 hours gives 546.00 | None |
| REQ-RENT-02 | The rentals page lists all rental products | S1 Rental Products AC1, AC2 | Matches | The page is reached only through the Categories menu |
| REQ-RENT-03 | A rental item in the cart is marked "This is a rental item" | S1 Rental Products AC4 | Differs. The cart shows "Item for rent, price per hour" | Wording difference only (assumption) |

### 3.3 Cart and checkout

| REQ ID | Requirement (in my words) | Source | Observed | Ambiguity / Assumption |
|---|---|---|---|---|
| REQ-CART-01 | Changing a quantity recalculates the line and cart totals and shows "Product quantity updated." | S1 v5 Checkout Cart Review AC2 | Matches. Quantity 3 of a 14.15 item gives 42.45 (S4) | None |
| REQ-CART-02 | Deleting an item removes it and recalculates the total | S1 AC3 | Matches | The delete button has no `data-test` attribute |
| REQ-CART-03 | An empty cart shows "Your shopping cart is empty" | S1 AC4 | Not checked | Planned for automation |
| REQ-CART-04 | A cart with both rental and non-rental items gets 15% off the subtotal, shown as its own line | S1 AC7, Combination Discount AC1, AC2 | Matches. 433.65 minus 65.05 gives 368.60 | Rounding rule for the discount is not specified (65.0475 shown as 65.05) |
| REQ-CART-05 | Removing all rental or all non-rental items removes the 15% discount | S1 AC8, Combination Discount AC3 | Matches | None |
| REQ-CART-06 | The combination discount appears on the invoice | S1 Combination Discount AC4 | Not checked | Planned |
| REQ-CHK-01 | A logged-out user gets a login step during checkout | S1 v5 Checkout Sign In AC1, AC2 | Matches | A "Continue as Guest" tab also exists. See section 4 |
| REQ-CHK-02 | A logged-in user sees "You are already signed in as [First Name] [Last Name]" | S1 Sign In AC5 | Differs. The text is "Hello Jane Doe, you are already logged in. You can proceed to checkout." | Wording difference only (assumption) |
| REQ-CHK-03 | Address fields are required and Proceed stays disabled while one is empty | S1 v5 Billing Address AC1, AC2 | Matches, with one extra required field: House number | Country is a dropdown, while AC1 describes it like a text field with a 40 character limit. Field length limits are not checked yet |
| REQ-CHK-04 | For a logged-in user the address is pre-filled from the account | S1 Billing Address AC4 | Partly. Street and city were filled. Country and postal code were empty although the profile has Country "Austria" | Postal code is also empty in the profile. Why country is empty is not investigated. The API accepts a billing address only when city and state match the postcode lookup (`/postcode-lookup`) for the country and postal code. Austria, 1010 and Vienna was rejected with 422 because the city did not match (S6) |
| REQ-PAY-01 | Five payment methods with their own fields | S1 v5 Payment AC1 to AC7 | Matches for all five | None |
| REQ-PAY-02 | A past card expiry date shows "Expiration date must be in the future." | S1 Payment AC4 | Matches. Confirm is also disabled | None |
| REQ-PAY-03 | Confirming places the order, shows the invoice number and clears the cart | S1 Payment AC9 | Differs in flow. The first Confirm click only validates the payment ("Payment was successful"). A second click on the same button places the order | Is the two-click flow intended? The confirmation email is not checked (no mail server). `POST /invoices` returned 201 on sprint5, while S2 lists 200 (S6) |
| REQ-PAY-04 | Invoice numbers follow one format | Not in S1 | Differs. A new order got `INV-2026000005`, while seeded invoices look like `INV-20260000040` (one digit longer) | The format is not specified. Not a defect on its own (assumption) |

### 3.4 Account

| REQ ID | Requirement (in my words) | Source | Observed | Ambiguity / Assumption |
|---|---|---|---|---|
| REQ-REG-01 | Focusing the password field shows four requirements that update while typing | S1 v5 User Registration AC2, AC3 | Matches | None |
| REQ-REG-02 | A strength indicator shows Weak to Excellent with a bar of 20% to 100% | S1 Registration AC4 | Differs in timing (S6). With automated typing the bar stayed at 0% until the field was left and one more character was typed. Then it showed 80%. The score in the page source counts `aA1!` as 4 of 5 rules, which is Very Strong (80%). The manual check showed Strong (60%) (S4), which fits a score one character behind (assumption) | Should the bar follow every keystroke? TC-039 is not automated because the result depends on how the text is entered. The bar element is `.strength-bar .fill` |
| REQ-REG-03 | A registered email cannot be used again | S1 Registration AC5 | Matches (S5). The second registration returns HTTP 409 with "A customer with this email address already exists." | S1 does not name a status code. S2 documents 409. The first assumption was 422 (see section 5) |
| REQ-LOGIN-01 | Valid credentials log in and redirect by role: `/account` for customers, `/admin/dashboard` for admins | S1 v5 User Login AC2 | Matches for both roles | None |
| REQ-LOGIN-02 | Wrong credentials show "Invalid email or password" | S1 Login AC3 | Matches | None |
| REQ-LOGIN-03 | Three wrong attempts in a row lock a customer account (HTTP 423). Admins are never locked | S1 Login AC4, AC5 | Matches for customers (S5). On a new account the three wrong attempts return 401 and the next login with the correct password returns 423. Admin lockout (AC5) is not checked | What resets the counter (a successful login, time) is not specified |
| REQ-LOGIN-04 | The login page shows "Sign in with Google" | S1 Login AC1, AC10 | Differs. No element with "Google" is on the page | A local build without Google configuration may hide the button (assumption). Not counted as a defect |
| REQ-LOGIN-05 | TOTP is required after the password when enabled | S1 Login AC7 to AC9, Two-Factor AC1 to AC6 | Not checked | Seed accounts are blocked from TOTP setup by design (AC6) |
| REQ-PROF-01 | The profile email is read-only | S1 v5 Customer Profile AC3 | Matches | None |
| REQ-PROF-02 | Favorites, Invoices and Messages pages open for a logged-in user | S1 Favorites AC1, Invoices AC1, Messages AC1 | Matches | None |
| REQ-INV-01 | Invoice detail shows the invoice data and a Download PDF button | S1 Invoices AC2, AC6 | Matches. The button was enabled | None |

### 3.5 Contact, admin and other

| REQ ID | Requirement (in my words) | Source | Observed | Ambiguity / Assumption |
|---|---|---|---|---|
| REQ-CON-01 | The message must have at least 50 characters | S1 v5 Contact Form AC3 | Matches. The error is "Message must be minimal 50 characters" | After the error, setting the text by script and clicking Send sent no request. Leaving the field or typing a key first made it send (S6). A user always types, so this is not counted as a defect (assumption) |
| REQ-CON-02 | Only empty `.txt` files can be attached | S1 Contact Form AC4 to AC6 | Partly. The field accepts `.txt` only. The two error messages are not checked yet | Only 0 KB files are allowed, which makes attachments useless in practice. The spec states it, so it is treated as intended |
| REQ-ADM-01 | The admin dashboard shows total sales by year and recent invoices | S1 v5 Admin Dashboard AC1 | Matches | None |
| REQ-ADM-02 | Admin menus for products, categories, brands, orders, users, messages and reports | S1 Admin AC2 to AC9 | Matches, with an extra Settings menu | See section 4 |
| REQ-CHAT-01 | The chat widget opens with four menu options | S1 v5 Chat Widget AC1 | Matches in structure. Labels differ ("Find a product" instead of "Find Product", "Create support ticket" instead of "Support") | Wording difference only (assumption) |
| REQ-GEO-01 | A location discount of 5% to 25% applies in five cities | S1 v5 Geo-Location Discount AC1 to AC4 | Not checked | Needs browser geolocation set to each city. Possible in automation |
| REQ-LANG-01 | The language selector offers DE, EN, ES, FR, NL, TR and switching updates the UI | S1 v5 Multi-Language AC3, AC4 | Differs. Seven languages are offered (EL is extra). Switching to DE works | See section 4 |
| REQ-PRIV-01 | `/privacy` shows the privacy policy | S1 v5 Privacy Policy AC1 | Not checked | None |

## 4. Behavior not described in the specification

These exist on sprint5 but are not in `v5.md`. They are not defects. The UI footer shows v6.0.0, so `v5.md` is probably older than the build (assumption).

| Area | Behavior |
|---|---|
| Product overview | CO2 rating badge, CO2 sorting, eco-friendly filter, Compare button, Live Activity widget |
| Product detail | Limit message "You can order at most 99 of this product." |
| Checkout | Guest checkout tab, required House number field, postcode lookup hint |
| Admin | Settings menu |
| Language | Greek (EL) |

Tests use the observed behavior where the spec is silent, and say so in the test case.

## 5. Corrections

| Date | What was recorded first | What is true | How it was found |
|---|---|---|---|
| 2026-11-26 | Walkthrough: the cart total jumped from 433.65 to 1,537.35 when the quantity went from 2 to 3 | The quantity actually went from 21 to 99. 99 x 14.15 + 136.50 = 1,537.35, so the total was correct | Recalculated from the screenshot, then checked with quantity 3 (42.45) |
| 2026-11-26 | Walkthrough: the password strength bar stays at 0% | The bar works. `aA1!` shows Strong at about 60% | Re-run with key-by-key typing still read 0%. Manual typing showed the bar working |
| 2026-11-28 | TC-060 expected HTTP 422 for a second registration with the same email (assumption) | The build returns 409, as the API documentation (S2) says. TC-060 now expects 409 | Control run of the API tests on sprint5 (S5) |
| 2026-11-28 | REQ-REG-02: the 0% bar was a reading problem in the automation. TC-039 expected Strong at about 60% for `aA1!` | The bar is set when the input event reaches the password component and stayed at 0% with automated typing. The page score for `aA1!` is Very Strong (80%). TC-039 expected result was changed and the case is not automated | Browser checks and the register page source (S6) |

## 6. Open questions

1. Maximum quantity: 99 (build) or 999,999,999 (spec)?
2. Is the two-click Confirm on the payment step intended?
3. Should the default price range hide products above 100?
4. What resets the failed login counter?
5. Is `v5.md` expected to describe the v6.0.0 build, or is a newer specification missing?
