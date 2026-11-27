# Exploratory session 01: product overview and product detail

| Item | Value |
|---|---|
| Charter | Find where search, filters, sorting, pagination and quantity rules behave differently from sprint5 |
| Build | sprint5-with-bugs (angular-ui `1b44a10e9e0e`, laravel-api `4a4232405d53`) |
| Session | 2026-11-26 23:52 to 2026-11-27 00:00. Automated browser walkthrough with Playwright (headed Google Chrome 158, key-by-key typing). Each item run twice |
| Data check | 2026-11-27. Read products, brands and categories from the API of the same build |
| Re-check | 2026-11-27 01:03 to 01:06. Items 1 to 7 below repeated in a separate browser session |
| Reference | Values observed on sprint5 (see [requirements-analysis.md](../requirements-analysis.md)) |

The session ran for 8 minutes, shorter than the 60 minute time box in the test plan.

## 1. Defect candidates

These are candidates, not confirmed defects. They are confirmed or rejected when the test suite runs on both builds (Step 7).

| ID | Area | Observed on sprint5-with-bugs | sprint5 | Re-check |
|---|---|---|---|---|
| C-01 | Sorting | All four sort options return the opposite order. Name (A - Z) starts with Wood Saw. Price (Low - High) starts with 125.23. The option values in the page are reversed (Name (A - Z) sends `name,desc`). The API itself sorts correctly for all four values | Order matches the label | Same |
| C-02 | Price range | The slider shows 1 to 100, but products priced 100.79, 119.24 and 125.23 are listed. The API with a 1 to 100 price range returns at most 80.19, so the page does not seem to apply the default range (assumption) | No product above 100 is shown by default | Same |
| C-03 | Product detail | The plus button does not change the quantity. It stays at 1 after two clicks | 1 to 2 | Same |
| C-04 | Product detail | After the quantity field is emptied it shows 1 again at once. Typing `-1` then leaves 11 after the field loses focus | `-1` becomes 1 | Same |
| C-05 | Add to cart | The message "Oeps, something went wrong." appears, but the cart icon is updated and the product is in the cart | "Product added to shopping cart." | Not repeated under the same conditions (the product was added with quantity 11 by mistake) |
| C-06 | Cart | With 11 x 14.15 in the cart, the line total shows $00.00 while the cart total shows 155.65 | Line total equals quantity x price | Seen once, during the re-check |
| C-07 | Cart | The delete button does not remove the product (2 attempts) | Product is removed | Seen once, during the re-check |
| C-08 | Text | Typos: "Contakt" in the menu, "Sorth" above the sort list, "Serch" on the search button, "Reltded products" on the product page | Correct spelling | Same |
| C-09 | Images | The logo and the icon next to the search title show as broken images | Images load | Same |
| C-10 | Category filter | The parent categories Hand Tools and Power Tools have no checkbox. Only child categories can be checked, so the parent and child rule (v5 Product Overview AC6) cannot be used | Parent checkbox checks all children | Same |

C-05, C-06 and C-07 are covered again in session 02 (cart and checkout).

## 2. Data differences (not defects)

The two builds are seeded with different data. These differences come from the seed, not from behavior.

| Item | sprint5 | sprint5-with-bugs |
|---|---|---|
| Products | 50, 5 pages | 26, 3 pages |
| Brands | Named brands (for example ForgeFlex Tools) | "Brand name 1" to "Brand name 10" |
| Hand Tools children | 7 | 5 (Hammer, Hand Saw, Wrench, Screwdriver, Pliers) |
| Product IDs | ULID | Numbers |
| Highest price | 178.20 | 125.23 |

Effect on the test suite: test cases that expect a fixed count (for example TC-008) will fail on sprint5-with-bugs because of the data alone. The automated tests read such counts from the API at run time, so that a failure points to behavior and not to the seed.

## 3. Same as sprint5

- 9 cards per page and the next page button
- Search for "ham" returns 7 products
- Searches with 2 and 41 characters are not sent
- Out of stock label on a card
- Add to favorites while logged out shows the unauthorized message
- Rental total: 4 hours x 136.50 = 546.00

## 4. Not covered

- CO2 sort options
- Dragging the price slider with the mouse
- Cart contents and checkout (session 02)
