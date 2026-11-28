# E-commerce Playwright Test Automation

> A QA side project on Toolshop, a practice web shop. The same Playwright UI and API tests run against a reference build and against a build with intentionally planted defects. Every failure on the defective build was classified, and a defect was counted only after it was reproduced by hand.

[![e2e](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/actions/workflows/e2e.yml/badge.svg)](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/actions/workflows/e2e.yml)

| Item | Result |
|---|---|
| Test cases | 62 written, 40 automated (28 UI, 12 API) |
| Reference build (sprint5) | 40 of 40 passed. 114 of 114 passed in 3 repeated runs |
| Intentionally defective build (sprint5-with-bugs) | 20 passed, 20 failed. Same failures locally and in CI |
| Defects found in the defective build | 11 by automation, 25 more by exploratory testing |
| Bug reports | [7 GitHub issues](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues), 2 of them Critical |
| CI | GitHub Actions matrix that starts both builds and runs all tests on every push. Each build job passes only when its failures match the expected list: none for sprint5, [20 for sprint5-with-bugs](ci/expected-failures-sprint5-with-bugs.txt) |
| Test reports | [sprint5](https://jaewon-orbit.github.io/ecommerce-playwright-test-automation/sprint5/) and [sprint5-with-bugs](https://jaewon-orbit.github.io/ecommerce-playwright-test-automation/sprint5-with-bugs/), published by CI on every push |

All defects listed here were found in a build that the Toolshop authors made defective on purpose for testing practice. They are not defects of a production system.

## What this project covers

| Activity | Where to look |
|---|---|
| Requirements analysis with sources, ambiguities and assumptions | [docs/requirements-analysis.md](docs/requirements-analysis.md) |
| Test plan with scope, approach, entry and exit criteria, risks | [docs/test-plan.md](docs/test-plan.md) |
| 62 test cases, each linked to a requirement and marked automated or manual | [docs/test-cases.csv](docs/test-cases.csv) |
| Playwright tests in TypeScript with page objects. UI and API projects | [tests/](tests/), [pages/](pages/), [support/](support/) |
| Three charter-based exploratory sessions | [docs/exploratory/](docs/exploratory/) |
| Comparison of both builds, test by test, with the verdict for each failure | [docs/results/sprint5-vs-with-bugs.md](docs/results/sprint5-vs-with-bugs.md) |
| Bug reports with steps, expected and actual results, severity and evidence | [Issues](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues), [template](.github/ISSUE_TEMPLATE/bug_report.md) |
| CI on GitHub Actions | [.github/workflows/e2e.yml](.github/workflows/e2e.yml) |

## How it works

```mermaid
flowchart LR
    A["Spec and API docs"] --> B["Requirements<br/>analysis"]
    B --> C["62 test cases"]
    C --> D["40 Playwright tests"]
    D --> E["sprint5<br/>reference build"]
    D --> F["sprint5-with-bugs<br/>defective build"]
    E --> G{"Passes on sprint5,<br/>fails on with-bugs?"}
    F --> G
    G -->|"element missing"| K["Not applicable"]
    G -->|"seed data missing"| L["Data difference"]
    G -->|"yes"| H["Reproduce by hand"]
    H -->|"reproduced"| I["Defect and bug report"]
    H -->|"not reproduced"| J["Test problem"]
```

sprint5 is the control. A test that fails on sprint5 is fixed before any result on the defective build is counted. A failure on the defective build is not a defect until the same steps fail by hand.

## Results

The latest Playwright reports, with screenshots, videos and traces of every failure, are published on [GitHub Pages](https://jaewon-orbit.github.io/ecommerce-playwright-test-automation/).

The reference build passes every automated test.

![Playwright report for sprint5: 40 of 40 passed](docs/images/sprint5-report.png)

The defective build fails 20 tests. Each failure was classified.

![Playwright report for sprint5-with-bugs: the 20 failed tests](docs/images/with-bugs-failed.png)

| Verdict | Tests | Meaning |
|---|---|---|
| Defect | 12 | Reproduced by hand and not seen on sprint5. These 12 tests found 11 defects |
| Not applicable | 5 | The element or endpoint under test does not exist in this older build |
| Data difference | 2 | The test looks up seed data that this build does not have |
| Test problem | 1 | Not reproduced by hand. The test cannot drive one form on this build |

Main defects found by automation:

| Defect | Severity | Issue |
|---|---|---|
| The invoice list is returned without authentication and includes other customers' invoices | Critical | [#1](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/1) |
| The 15% discount for a cart with rental and non-rental items is not applied | Critical | [#2](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/2) |
| Items cannot be removed from the cart | Major | [#3](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/3) |
| No account lockout after repeated wrong passwords | Major | [#4](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/4) |
| Price sort options are reversed | Major | [#5](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/5) |
| Plus and minus buttons on the product page do not change the quantity | Major | [#6](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/6) |

The full list, including the 25 defects found only by exploratory testing, is in the [comparison](docs/results/sprint5-vs-with-bugs.md).

## Narrowing down failures

A failing test is a question, not an answer. These are the cases where the first reading was wrong or incomplete, and how the cause was found.

**1. The defect shown in the trace.** TC-009 selects "Price (Low - High)". The report shows the assertion that failed in both the run and the retry.

![TC-009 failure detail in the Playwright report](docs/images/with-bugs-tc009-detail.png)

The trace shows the page at that moment. The option is selected, and the most expensive products are listed first. A probe of the network requests showed that the page asks the API for `sort=price,desc`, while the API itself sorts correctly. The same steps by hand gave the same order, so it was counted as a defect ([#5](https://github.com/jaewon-orbit/ecommerce-playwright-test-automation/issues/5)).

![TC-009 trace: Price (Low - High) is selected and the most expensive products come first](docs/images/with-bugs-tc009-trace.png)

**2. Thirty failures, one cause.** The first run on the defective build had 30 failures. Most page snapshots showed the same home page. A small probe script showed that this build uses hash routes (`/#/product/1`), so a direct path always landed on the home page. Only the way the tests open a page was changed. The expected results stayed the same, and the reference build still passed 40 of 40.

**3. One defect blocking eight tests.** The cart and checkout tests waited for the "Product added to shopping cart." message before they continued. On the defective build that message is replaced by an error, which is the defect TC-020 checks. The setup step now waits for the cart badge to change instead, so each test reaches its own check and finds its own defect.

**4. Automation fails, a person does not.** TC-047 could not send the contact form on the defective build. Chosen with the mouse, the subject was accepted and the message was sent. The failure is recorded as a test problem, not as a defect.

**5. A recorded candidate that did not hold.** An exploratory session recorded that one wrong password made the next correct login fail. A repeated check through the API with one, three and five wrong passwords did not reproduce it. The note was corrected, and only the missing lockout was reported.

**6. CI could not start the app.** On the GitHub runner the API never answered. The image manifests showed that the web (nginx) and cron images exist only for linux/arm64, while the runner is linux/amd64. The workflow now sets up QEMU before starting the build.

## Test design

| Technique | Examples |
|---|---|
| Equivalence partitioning and boundary values | Search with 2 and 3 characters, and with 40 and 41. Contact message with 49 and 50 characters. Quantity 0, -1 and 1000000000 |
| State-based testing | Three wrong passwords lock a customer account (401, 401, 401, then 423) |
| Combinations | Rental and non-rental items together for the discount. Category and brand filters combined |
| API testing against the documentation | Status codes compared with the OpenAPI document. `POST /invoices` returns 201 where the document says 200 |
| Exploratory testing | Three sessions with a charter each: product list, cart and checkout, account and contact form |
| Gray box diagnosis | Network requests, page snapshots, traces and the app source used to locate the cause of a failure |
| Traceability | Requirement ID in the test case, test case ID in the test title. The 40 automated test cases in the CSV match the 40 test titles |

Expected values that depend on seed data (counts, IDs, prices) are read from the API at run time, so the same tests run on both builds.

## How to run

Requirements: Docker, Node.js 26, and the [Toolshop repository](https://github.com/testsmith-io/practice-software-testing) at commit `ae7caecb811dd8952c09d997e69be7cb946ecd44`.

```bash
git clone https://github.com/testsmith-io/practice-software-testing.git ../toolshop
git -C ../toolshop checkout ae7caecb811dd8952c09d997e69be7cb946ecd44

npm ci
npx playwright install chromium

# Start a build and seed the database (sprint5 or sprint5-with-bugs)
TOOLSHOP_DIR=$PWD/../toolshop ./scripts/switch-sprint.sh sprint5

# Tests that enter a wrong password for the seeded customer run separately
npx playwright test --grep-invert "TC-058|TC-042"
npx playwright test --grep "TC-058|TC-042"
npx playwright show-report
```

The app runs at http://localhost:4200 and the API at http://localhost:8091.

## Repository layout

```
docs/
  requirements-analysis.md   requirements, sources, ambiguities
  test-plan.md
  test-cases.csv             62 test cases
  exploratory/               session notes
  results/                   sprint5 vs sprint5-with-bugs
pages/                       page objects
support/                     API helpers, routing, seed data lookups
tests/ui/                    28 UI tests
tests/api/                   12 API tests
scripts/switch-sprint.sh     start a build and seed the database
.github/                     CI workflow and bug report template
```

## Limitations

- The defective build has an older UI. Guest checkout, some address and payment fields, the password strength bar and the language switch are missing there. Tests for them are counted as not applicable, not as detected defects.
- 22 of the 62 test cases are manual only.
- Severity is proposed by the tester and was not confirmed with the Toolshop authors.
- The Docker images are tagged `latest`, so results record the image IDs. The web and cron images are published for arm64 only, so CI runs them through QEMU.
- All testing was done on a local Docker setup. The public Toolshop site was not tested.

## Attribution

Toolshop ([practice-software-testing](https://github.com/testsmith-io/practice-software-testing)) is made by Testsmith. This repository contains only my own test code and documents. The Toolshop source is downloaded at run time and is not included. This project is not affiliated with Testsmith.
