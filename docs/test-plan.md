# Test Plan: Toolshop

## 1. Purpose

Check whether a set of manual, exploratory and automated tests can tell a correct build of Toolshop apart from a build with intentional defects.

Toolshop is a practice web shop published by Testsmith. It comes in two builds:

- **sprint5**: the reference build. Used as the control
- **sprint5-with-bugs**: the same application with defects added on purpose

The same tests run against both builds. A test that passes on sprint5 and fails on sprint5-with-bugs is evidence that it detects a defect. Requirements are listed in [requirements-analysis.md](requirements-analysis.md).

## 2. Scope

**In scope**

- Product overview: pagination, search, category and brand filters, sorting, price range
- Product detail and rentals: quantity rules, add to cart, favorites, rental duration
- Cart: quantity changes, totals, combination discount
- Checkout: sign in step, billing address, five payment methods, order confirmation
- Account: registration form and password rules, login, profile, favorites, invoices
- Contact form validation
- Main API operations: products, brands, categories, carts, users (login and register), invoices

**Out of scope**

- Performance and load
- Security testing beyond input validation
- Mobile layouts and browsers other than Chrome
- Email delivery (no mail server in the local setup)
- Google sign-in and TOTP (not available on the seed accounts or the local build)
- Admin create, edit and delete screens (only the dashboard and login redirect are covered)

## 3. Versions under test

| Item | sprint5 | sprint5-with-bugs |
|---|---|---|
| Toolshop repository commit | `ae7caecb811dd8952c09d997e69be7cb946ecd44` | same |
| angular-ui image ID | `4d3afe2e32b4` | `1b44a10e9e0e` |
| laravel-api image ID | `c7f7370d9184` | `4a4232405d53` |
| web, cron, mariadb image IDs | `5bf7730fe077`, `ba83d46a90d5`, `1735b64c8e82` | same |

Images are tagged `latest` and can change upstream. Every test run records the image IDs it ran against.

## 4. Approach

| Activity | Purpose | Output |
|---|---|---|
| Requirements analysis | Turn the user stories, API documentation and observed behavior into a numbered list. Record where the spec is unclear | `docs/requirements-analysis.md` |
| Test case design | Equivalence classes, boundary values and decision tables for quantities, prices, discounts and form rules | `docs/test-cases.csv` |
| Exploratory testing | Time-boxed sessions (60 to 90 minutes) on the defective build, one charter each | `docs/exploratory/` |
| UI automation | Playwright with TypeScript and page objects. Test titles start with the test case ID | `tests/ui/`, `pages/` |
| API automation | Playwright request context against the local API | `tests/api/` |
| Comparison | Run the same suite on both builds and compare results per test case | `docs/results/sprint5-vs-with-bugs.md` |
| Defect reporting | One issue per defect in this repository | GitHub Issues |

Rules for results:

- sprint5 is the control. A test that fails on sprint5 is fixed first and is not counted on the defective build
- An automated failure on sprint5-with-bugs counts as a defect only after it is reproduced manually
- Flaky tests are reported with their cause, not hidden
- Every confirmation states how it was done: Playwright or manual

## 5. Environment

| Item | Value |
|---|---|
| Machine | macOS on Apple Silicon |
| Application | Toolshop in Docker (`docker-compose.prod.yml`), local only. UI `localhost:4200`, API `localhost:8091` |
| Browser | Google Chrome (headed for exploration), Chromium (Playwright, headless in CI) |
| CI | GitHub Actions on Ubuntu, both builds as a matrix |
| Build switch | `scripts/switch-sprint.sh <sprint>` recreates the containers, seeds the database and fixes storage permissions |

## 6. Entry and exit criteria

**Entry**

- The target build is running and `GET /brands` returns 200
- Image IDs match section 3
- The database is freshly seeded

**Exit**

- All High priority test cases executed on both builds
- 100% of automated tests pass on sprint5
- Every failure on sprint5-with-bugs is classified as defect, test problem or environment problem
- Every confirmed defect has an issue

## 7. Risks and mitigations

| Risk | Mitigation |
|---|---|
| `latest` image tags change upstream | Record image IDs with every result |
| Switching builds keeps the old API code in the `laravel-app-code` volume | Always recreate with `down -v` (done by the switch script) |
| `laravel.log` owned by root makes most API calls return 500 | The switch script and CI fix storage permissions after seeding |
| UI and API images are amd64 only and run under emulation on Apple Silicon | Allow longer start-up waits. CI runs on amd64 |
| The automation reads a UI state differently from what a person sees (seen with the password strength bar) | Confirm unexpected automated results manually before recording them |
| `v5.md` describes an older version than the build (UI shows v6.0.0) | Use observed sprint5 behavior where the spec is silent and say so in the test case |
| Seed accounts can be locked by failed login tests | Use a freshly registered account for lockout tests |
| The public demo site is behind bot protection | Test only against the local build |

## 8. Schedule

| Order | Work |
|---|---|
| 1 | Requirements analysis (done) |
| 2 | Test plan (this document) |
| 3 | Test cases |
| 4 | Exploratory sessions on sprint5-with-bugs, in parallel with API automation |
| 5 | UI and API automation |
| 6 | Run on both builds, compare, report defects |
| 7 | CI, README, published test reports |

## 9. Deliverables

- Requirements analysis, test plan and test cases in `docs/`
- Exploratory session notes
- Playwright test code
- Comparison of results between the two builds
- Defect reports as GitHub Issues
- HTML test reports for both builds

## 10. Deviations from the plan

The sections above are the plan as written before testing. This section records where the execution differed.

| Item | Plan | What happened |
|---|---|---|
| Exploratory session length (section 4) | Time-boxed sessions of 60 to 90 minutes | The three sessions took 8, 10 and 19 minutes. They were automated browser walkthroughs with Playwright, each item run twice, and their findings were checked again by hand later. The session notes state this |
| Test design (section 4) | Decision tables for quantities, prices, discounts and form rules | Combinations such as rental and non-rental items or category and brand filters are covered by individual test cases. No separate decision table was written |
| Failure classes (section 6) | Defect, test problem or environment problem | Defect, not applicable, data difference or test problem. The defective build has an older UI and different seed data, so two more classes were needed. Environment problems were fixed before the final runs |
| Issues for confirmed defects (section 6) | Every confirmed defect has an issue | Issues were filed for the six automated defects with the highest severity and for one defect found by exploratory testing. All other defects are listed with their evidence in [the comparison](results/sprint5-vs-with-bugs.md) |
| Image platforms (section 7) | UI and API images are amd64 only. CI runs on amd64 | The web (nginx) and cron images are published for arm64 only, so the API did not answer on the amd64 runner. CI now sets up QEMU before it starts the build |
