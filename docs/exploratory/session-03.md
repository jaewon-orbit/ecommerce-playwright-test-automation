# Exploratory session 03: account and contact form

| Item | Value |
|---|---|
| Charter | Find where sign up, sign in, the account pages, the contact form and the language switch behave differently from sprint5 |
| Build | sprint5-with-bugs (angular-ui `1b44a10e9e0e`, laravel-api `4a4232405d53`) |
| Session | 2026-11-28 21:28 to 21:47. Automated browser walkthrough with Playwright (headed Google Chrome, key-by-key typing). Each item started in a new browser context and was run twice |
| Accounts | Seeded customer and admin accounts with the correct password only. Wrong passwords were entered only on accounts created in this session |
| Reference | [requirements-analysis.md](../requirements-analysis.md), [test-cases.csv](../test-cases.csv), [session 01](session-01.md), [session 02](session-02.md) |

## 1. Earlier candidates seen again

| ID | Result in this session |
|---|---|
| C-08 | Same. The menu still shows "Contakt" and the home search button still shows "Serch". The title, labels and button inside the contact page have no typo |
| C-09 | Same. The logo image source is `broken.png` |
| C-16 | The same "User Data not found" text appears in the user menu right after a customer sign in, without placing an order (see C-19) |

## 2. New defect candidates

These are candidates, not confirmed defects. They are confirmed or rejected in Step 7.

| ID | Area | Observed on sprint5-with-bugs | sprint5 | Reproduced |
|---|---|---|---|---|
| C-17 | Sign up | The labels "Country" and "State" are swapped. The field under "Country" is the state text field and the field under "State" is the country list | Each label matches its field (from the sprint5 tour) | 2/2 |
| C-18 | Sign up | Signing up with an email that is already registered returns HTTP 409 and shows "User already registered - Your password hint is: Name of your cat!" | HTTP 409 with "A customer with this email address already exists." (TC-060, confirmed on sprint5 on 2026-11-28). The status code is the same on both builds. The candidate is the password hint in the message | 2/2 |
| C-19 | Sign in | After a customer signs in, the user menu shows "User Data not found" instead of the name. The network shows `GET /users/me` 200 and then 401 | The menu shows the user name (seed name Jane Doe) | 2/2 |
| C-20 | Sign in | On a new account, one wrong password makes the next correct password fail with 401 "Invalid email or password". After three wrong passwords there is no HTTP 423 and no lock message | The correct password works until three failures in a row (REQ-LOGIN-03). After three failures, HTTP 423 (TC-059, confirmed on sprint5 on 2026-11-28) | 2/2 |
| C-21 | Profile | The email field can be edited (not read only, not disabled). Nothing was saved | The email field cannot be edited (TC-044) | 2/2 |
| C-22 | Profile | First name shows "Doe", last name shows "Jane", city shows "City not found" | First name Jane, last name Doe (seed data) | 2/2 |
| C-23 | Favorites | Adding a product returns HTTP 201 and the product appears in My favorites, but the message is "Oeps, something went wrong." | No error message on success | 2/2 |
| C-24 | Invoices | The invoice detail page has no Download PDF button | Download PDF button shown and enabled (TC-046) | 2/2 |
| C-25 | Invoices | On the invoice detail page, address, postcode and state show "undefined", city shows "The Netherlands", country shows "Utrecht" and the payment method shows "Method not found" | Invoice data shown (TC-046) | 2/2 |
| C-26 | Contact | The subject list has two extra items "Error 101: Subject not found" and "Error 202: Translation error" | No error items in the list | 2/2 |
| C-27 | Contact | A .txt attachment with content is accepted and attached (HTTP 200) | "File should be empty." (TC-048) | 2/2 |
| C-28 | Contact | The hint says txt, pdf and jpg files under 500KB are allowed, but a .pdf is rejected with "The file extension is incorrect, we only accept txt files." The message itself is saved before the attachment is rejected | Only an empty .txt is accepted (REQ-CON-02). A .pdf shows "File should have a txt extension." (TC-048) | 2/2 |
| C-29 | Navigation | The Home link points to the contact page. The Categories menu has the items "UNDEFINED" and "Chainsaws" | Home opens the product list | Seen during the session, not repeated on purpose |

Corrected on 2026-11-28: the sprint5 column of C-18 and C-20 was updated after the API control run on sprint5. C-18 first expected HTTP 422, but sprint5 also returns 409, so only the password hint in the message remains a candidate.

Corrected on 2026-11-29: the first part of C-20 was not reproduced. In the automated run and in a manual API check on 2026-11-29, new accounts with one, three and five wrong passwords could still log in with the correct password (HTTP 200). What remains of C-20 is the missing lockout: no HTTP 423 after three failures.

## 3. Differences that may come from an older UI version

These differ from sprint5, but the elements do not exist at all, so they look like a different UI version rather than a planted defect (assumption). The page title of this build is "Practice Software Testing - Toolshop - v5.0 with bugs".

| Area | sprint5 | sprint5-with-bugs |
|---|---|---|
| Password field | Requirement list and strength bar under the field | No requirement list, no strength text and no strength bar element in the page. A password under 10 characters is rejected on submit with "Password must be minimal 10 characters long." |
| Language switch | Language selector in the menu | No language selector. The html lang is "en" |
| Sign up address fields | Street, house number, postal code | Address and postcode, no house number |

Effect on the test suite: TC-038 (password requirement list), TC-039 (strength bar) and TC-049 (language switch) cannot pass on sprint5-with-bugs because the elements do not exist. In the comparison these are classified as "not applicable on this build", not as detected defects.

## 4. Same as sprint5

- Submitting an empty sign up form shows a required message for every field and sends no request
- A valid sign up returns HTTP 201 and opens the login page
- A customer signs in to `/account` and an admin signs in to `/admin/dashboard`
- A wrong password shows "Invalid email or password"
- An existing favorite shows "Product already in your favorites list."
- Removing a favorite works and stays removed after a reload
- My messages opens without errors and shows the empty list text
- A contact message of 49 characters shows "Message must be minimal 50 characters" and 50 characters is sent with "Thanks for your message! We will contact you shortly."
- A message sent while signed in appears in My messages with the status NEW

## 5. Other observations (not candidates yet)

- On the sign up and contact forms, choosing a list item only through the select option API does not update the form value. Choosing it with the keyboard and leaving the field works. Not checked on sprint5. To be considered when writing the automated tests
- In the profile email field, a typed character was inserted in the middle of the text instead of at the end. Seen once, cause not checked
- The test data created in this session (accounts, contact messages, favorites) is removed when the database is reseeded before the next run

## 6. Not covered

- Account lockout after three failures (could not be separated from C-20)
- Language switch, reload and switch back (no selector)
- PDF download (no button)
- Submit messages for each password rule (only the last value was submitted)
- Whether a sign up success message is shown briefly
- Forgot password, TOTP and Google sign in
