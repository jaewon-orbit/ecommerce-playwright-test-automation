# Results: sprint5 vs sprint5-with-bugs

The same automated tests were run against two builds of the Toolshop practice app. sprint5 is the reference build. sprint5-with-bugs is a build in which the Toolshop authors planted defects on purpose. A test that passes on sprint5 and fails on sprint5-with-bugs was then checked by hand before it was counted as a defect.

## 1. Versions and environment

| Item | sprint5 | sprint5-with-bugs |
|---|---|---|
| Toolshop repository commit | `ae7caecb811dd8952c09d997e69be7cb946ecd44` | same |
| Test code commit | `8f37b12` | same |
| angular-ui image ID | `4d3afe2e32b4` | `1b44a10e9e0e` |
| laravel-api image ID | `c7f7370d9184` | `4a4232405d53` |
| web, cron, mariadb image IDs | `5bf7730fe077`, `ba83d46a90d5`, `1735b64c8e82` | same |
| UI title | Toolshop v6.0.0 (footer) | "Practice Software Testing - Toolshop - v5.0 with bugs" |
| Seed data | 50 products, ULID ids | 26 products, numeric ids |
| Run date | 2026-11-29 00:31 KST | 2026-11-29 00:51 KST |

Environment: macOS on Apple Silicon, Docker Desktop, Playwright 1.65.1 with Chromium (Desktop Chrome profile), local only. The database was reseeded right before each run.

The images are tagged `latest`, so the image IDs identify the exact builds.

## 2. Summary

| Item | sprint5 | sprint5-with-bugs |
|---|---|---|
| Automated tests | 40 | 40 |
| Passed | 40 | 20 |
| Failed | 0 | 20 |
| Same result in 3 repeated runs | 114 of 114 passed | 38 of 38 tests gave the same result each time |

How the 20 failures on sprint5-with-bugs were classified:

| Verdict | Tests | Meaning |
|---|---|---|
| Defect | 12 | Reproduced by hand on sprint5-with-bugs and not seen on sprint5. These 12 tests found 11 defects |
| Not applicable | 5 | The element or endpoint under test does not exist in this build. Not counted as a defect |
| Data difference | 2 | The test looks up seed data that this build does not have. Not counted as a defect |
| Test problem | 1 | The failure was not reproduced by hand. The test cannot drive this form on this build |

TC-042 and TC-058 enter a wrong password for the seeded customer, so they run in a separate run after the others. The seeded customer could still sign in after every run on both builds.

## 3. Results per test case

Defect IDs (C-xx) refer to the candidates in the [exploratory session notes](../exploratory/).

| TC ID | Scenario | sprint5 | sprint5-with-bugs | Verdict | Defect |
|---|---|---|---|---|---|
| TC-001 | Home page shows a grid of product cards | Pass | Fail | Defect | C-30: the image of Slip Joint Pliers is hidden (`d-none`). Wood Saw has the same problem (seen by hand) |
| TC-002 | Next page button shows the next products | Pass | Pass | - | - |
| TC-003 | Search with 3 characters | Pass | Pass | - | - |
| TC-004 | Search with 2 characters is not sent | Pass | Pass | - | - |
| TC-005 | Search length boundary at 40 and 41 | Pass | Pass | - | - |
| TC-006 | Checking a parent category checks its children | Pass | Fail | Defect | C-10: Hand Tools has no checkbox |
| TC-008 | Category and brand filters combine with AND | Pass | Fail | Data difference | The brand ForgeFlex Tools is not in this seed |
| TC-009 | Sort by price low to high | Pass | Fail | Defect | C-01: "Price (Low - High)" requests `sort=price,desc` |
| TC-012 | Price slider default range | Pass | Fail | Defect | C-02: the default request has no upper bound (`between=price,1`), so products above 100 are listed |
| TC-016 | Plus and minus change the quantity | Pass | Fail | Defect | C-03: plus and minus do not change the quantity |
| TC-017 | Typed quantity below 1 becomes 1 | Pass | Pass | - | - |
| TC-018 | Typed quantity above the limit is clamped | Pass | Pass | - | - |
| TC-020 | Add to cart shows a confirmation | Pass | Fail | Defect | C-05: "Oeps, something went wrong." is shown, while the product is added |
| TC-021 | Add to favorites while logged out is refused | Pass | Pass | - | - |
| TC-022 | Adding the same favorite twice is refused | Pass | Pass | - | - |
| TC-023 | Rental total is hourly rate times hours | Pass | Pass | - | - |
| TC-025 | Changing the quantity in the cart | Pass | Fail | Defect | C-11: no "Product quantity updated." message |
| TC-027 | Empty cart shows a message | Pass | Fail | Defect | C-07: the delete button does not remove the item |
| TC-028 | Rental and non-rental items get 15% off | Pass | Fail | Defect | C-12: no subtotal and no discount line |
| TC-029 | Removing the rental item removes the discount | Pass | Fail | Defect | C-12: the discount line is missing before the removal, so the removal itself was not tested |
| TC-031 | Logged-out checkout asks to sign in | Pass | Fail | Not applicable | No guest checkout tab in this build |
| TC-033 | Proceed stays disabled while a field is empty | Pass | Fail | Not applicable | The address step has different fields (no street, no house number) |
| TC-036 | Past card expiry date is rejected | Pass | Fail | Not applicable | Blocked at the address step. This build also has no expiry date field |
| TC-037 | Placing an order shows the invoice number | Pass | Fail | Not applicable | Blocked at the address step. C-16 was found by exploratory testing only |
| TC-040 | Customer login goes to the account page | Pass | Pass | - | - |
| TC-041 | Admin login goes to the admin dashboard | Pass | Pass | - | - |
| TC-042 | Wrong password shows an error | Pass | Pass | - | - |
| TC-047 | Contact message length boundary at 49 and 50 | Pass | Fail | Test problem | The subject chosen by the test does not reach the form ("Subject is required"). Chosen with the mouse, the message is sent |
| TC-051 | API: product list is paginated | Pass | Pass | - | - |
| TC-052 | API: product detail matches the list | Pass | Pass | - | - |
| TC-053 | API: unknown product id returns 404 | Pass | Pass | - | - |
| TC-054 | API: search by name | Pass | Pass | - | - |
| TC-055 | API: category and brand filters combine | Pass | Fail | Data difference | The brand ForgeFlex Tools is not in this seed |
| TC-056 | API: sort by price ascending | Pass | Pass | - | - |
| TC-057 | API: login with valid credentials | Pass | Pass | - | - |
| TC-058 | API: login with a wrong password | Pass | Pass | - | - |
| TC-059 | API: three failed logins lock the account | Pass | Fail | Defect | C-20: after 3 and after 5 wrong passwords the correct password still logs in (200, not 423) |
| TC-060 | API: a registered email cannot be used again | Pass | Pass | - | The response reveals a password hint (C-18). The test does not check for this |
| TC-061 | API: invoices need authentication | Pass | Fail | Defect | C-31: `GET /invoices` returns 200 without a token. It also lists other customers' invoices, with or without a token |
| TC-062 | API: add an item to a cart | Pass | Fail | Not applicable | This build has no `/carts` endpoint |

## 4. Defects found by automation

All of them were reproduced by hand on sprint5-with-bugs on 2026-11-29. The six with the highest severity are reported as issues in this repository. The severity is proposed.

| Defect | Area | Summary | Proposed severity | Test | Issue |
|---|---|---|---|---|---|
| C-31 | API, invoices | Invoice list is returned without authentication and includes other customers' invoices | Critical | TC-061 | [#1](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/1) |
| C-12 | Cart | The 15% combination discount is not applied | Critical | TC-028, TC-029 | [#2](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/2) |
| C-07 | Cart | Items cannot be removed from the cart | Major | TC-027 | [#3](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/3) |
| C-20 | Login | No account lockout after repeated wrong passwords | Major | TC-059 | [#4](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/4) |
| C-01 | Product list | Price sort options are reversed | Major | TC-009 | [#5](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/5) |
| C-03 | Product detail | Plus and minus buttons do not change the quantity | Major | TC-016 | [#6](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/6) |
| C-02 | Product list | Products above the default price range are listed | Minor | TC-012 | - |
| C-10 | Product list | Parent category Hand Tools has no checkbox | Minor | TC-006 | - |
| C-05 | Product detail | Error message after a successful add to cart | Minor | TC-020 | - |
| C-11 | Cart | No confirmation after a quantity change | Minor | TC-025 | - |
| C-30 | Product list | Some product images are hidden | Minor | TC-001 | - |

## 5. Defects found by exploratory testing only

The automated tests did not detect these. Each one differs from sprint5. The evidence column says how it was seen.

| Defect | Area | Summary | Evidence |
|---|---|---|---|
| C-04 | Product detail | Typing -1 in the quantity field gives 11 | Session 01. TC-017 sets the value in one step and passes. The difference may come from key by key typing (assumption) |
| C-06 | Cart | The line total is always $00.00, while the cart total is correct | Session 02 (2/2), checked by hand on 2026-11-29 |
| C-08 | Navigation | Typos: "Contakt", "Sorth", "Serch" | Session 01, session 03, page snapshots of the automated run |
| C-09 | Navigation | The logo image is broken (`broken.png`) | Session 01, session 03 |
| C-13 | Cart | Two column headers named "Total" | Session 02, page snapshot of TC-028 |
| C-14 | Checkout | The postcode field is pre-filled with "missing value" | Session 02 (2/2), page snapshot of TC-033 |
| C-15 | Payment | Extra payment method "Errror 304 - Missing Payment Gateway" | Session 02 (2/2) |
| C-16 | Payment | The second Confirm does not place the order | Session 02 (1/1, run once to avoid duplicate orders) |
| C-17 | Sign up | The labels Country and State are swapped | Session 03 (2/2) |
| C-18 | Sign up | The duplicate email message reveals a password hint | Session 03 (2/2), response recorded by TC-060. Reported as [#7](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/7) |
| C-19 | Sign in | The user menu shows "User Data not found" after sign in | Session 03 (2/2) |
| C-21 | Profile | The email field can be edited | Session 03 (2/2) |
| C-22 | Profile | First and last name are swapped, city shows "City not found" | Session 03 (2/2) |
| C-23 | Favorites | A successful add shows "Oeps, something went wrong." | Session 03 (2/2) |
| C-24 | Invoices | No Download PDF button | Session 03 (2/2) |
| C-25 | Invoices | Invoice detail shows "undefined" and swapped fields | Session 03 (2/2) |
| C-26 | Contact | Extra subject items "Error 101: Subject not found" and "Error 202: Translation error" | Session 03 (2/2), subject list read on 2026-11-29 |
| C-27 | Contact | A non-empty .txt attachment is accepted | Session 03 (2/2) |
| C-28 | Contact | The hint allows pdf and jpg, but a .pdf is rejected after the message is saved | Session 03 (2/2) |
| C-29 | Navigation | Home links to the contact page. Categories has "UNDEFINED" and "Chainsaws" | Session 03 (seen once), page snapshots of the automated run (Home link) |
| C-32 | Checkout | The address step heading reads "Blliling Adress" | Page snapshot of TC-033 |
| C-33 | Product list | Moving the price slider does not filter the list | Checked by hand on both builds on 2026-11-29 |
| C-34 | Product detail | The Add to favorites button covers half of the Add to cart button | Checked by hand on both builds on 2026-11-29 |
| C-35 | Cart | Adding the same product again keeps the quantity at 1 | Checked by hand on both builds on 2026-11-29. On sprint5 a rental added twice had quantity 2 (assumption: the second add raised it) |
| C-36 | Product detail | A rental product shows "Out of stock" and can still be added to the cart | Checked by hand on both builds on 2026-11-29 |

## 6. Limitations

- The bug build has an older UI. Guest checkout, the address fields, the payment fields, the password strength bar and the language switch differ or do not exist. Tests for them cannot pass there and are not counted as detected defects (section 3 and the session notes).
- The tests reach both builds through the same steps. Only the way a page is opened differs (path or hash routes), and the expected results are the same on both builds.
- TC-047 depends on a list choice that this build does not take from automated input. The same steps by hand work.
- On this build, `GET /products/01JZZZZZZZZZZZZZZZZZZZZZZZ` returns product 1. The id seems to be read as the number 1 (assumption). This is noted as an observation and not counted.
- Severity is proposed by the tester and was not confirmed with the Toolshop authors.

## 7. Runs in CI

The same tests run on GitHub Actions on every push ([workflow](../../.github/workflows/e2e.yml)). Each build runs in its own job on an Ubuntu (amd64) runner. The job starts the build with `scripts/switch-sprint.sh`, records the image IDs in the job summary and runs the tests in the same two parts as locally.

The web (nginx) and cron images are published for arm64 only. The runner sets up QEMU so that it can start them.

The test code (`tests`, `pages`, `support` and the Playwright configuration) has not changed since `8f37b12`. Later commits changed only the workflow, the documents and the package name.

| Run | Commit | sprint5 | sprint5-with-bugs | Failed tests compared with the local run |
|---|---|---|---|---|
| [46165448897](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/actions/runs/46165448897) | `3479837` | 40 passed | 20 passed, 20 failed | Same 20 tests |
| [46166963837](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/actions/runs/46166963837) | `4842ae4` | 40 passed | 20 passed, 20 failed | Counts only |
| [46169121167](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/actions/runs/46169121167) | `8755022` | 40 passed | 20 passed, 20 failed | Same 20 tests |
| [46170819511](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/actions/runs/46170819511) | `5f80543` | 40 passed | 20 passed, 20 failed | Counts only |
| [46171831215](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/actions/runs/46171831215) | `76aabda` | 40 passed | 20 passed, 20 failed | Same 20 tests, checked by CI |

No test was flaky in these runs. CI retries a failed test once, and every failure on sprint5-with-bugs failed on the retry as well.

Since `76aabda`, each job compares its failures with a list: none for sprint5 and the 20 tests in [ci/expected-failures-sprint5-with-bugs.txt](../../ci/expected-failures-sprint5-with-bugs.txt) for sprint5-with-bugs. A job fails only when a test fails that is not on the list, or when a listed test stops failing.

The HTML reports of the latest run, with screenshots, videos and traces of every failure, are published on [GitHub Pages](https://jaewon-orbit.github.io/ecommerce-playwright-test-automation/).
