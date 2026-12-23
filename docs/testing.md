# Testing

## Validation policy

**Documentation or agent guidance only** — run both checks and search for
references to moved files. If you edit a skill, verify its frontmatter and
linked documents. Application tests are optional for these changes.

```bash
npm run check:docs
git diff --check
```

**Code, tests or application configuration** — run the full sequence before
handoff, including for refactors. Focused tests help during development.

```bash
npm run lint
npm test
npm run typecheck
npm run check:docs
npm run build
npm run test:e2e
git diff --check
```

| Change or milestone | Additional checks |
| --- | --- |
| Styles, layout, Sass/CSS, MUI sizing or responsive behavior | `npm run check:style-units` |
| Localization | Include lint from the baseline and `npm run check:style-units` |
| Before any PR or demo | Full code sequence plus `npm run check:style-units` |
| Live Sales integration | [Exercise the running backend](../README.md#load-the-sales-api) and run the relevant [live checks](#live-sales-tests) |

Investigate failures and fix in-scope causes. Report commands run and outcomes,
separating warnings from failures. Identify any blocked command and the reason.
Count only completed successful checks as passes.

## Strategy

Add a regression test for each behavior change. Keep the baseline independent
of Sales by using the bundled fixture and intercepted responses. Run it without
live credentials. `npm run test:e2e` excludes `@evidence`.

| Layer | What to test |
| --- | --- |
| Vitest | [Analytics](../src/analytics/) calculations, empty data, headers, fallback, filenames and CSV. Test shared utilities beside their implementations. |
| Testing Library and JSDOM | [App](../src/App.test.tsx), native form validation, pending and retry states, safe redirects, preference storage, translation parity and feedback. |
| [Playwright](../tests/e2e/) | Route guards, return URLs, logout, theme, language, grid ordering, real chart rendering, downloads, failure recovery, storage and mobile overflow. Prefer roles, labels and accessible names. |
| Documentation | [Link checker tests](../scripts/check-doc-links.test.js) run in Vitest. [Link checks](README.md#maintaining-these-guides) scan the actual workspace. |

## Browser setup

From a fresh checkout, run `npm ci`, `npm run test:e2e:install` and
`npm run test:e2e`. Reinstall managed Chromium after Playwright upgrades.
Both desktop Chrome and Pixel 7 profiles use it. For a custom cache, set
`PLAYWRIGHT_BROWSERS_PATH` for installation and execution. Avoid hardcoded
browser binaries. See the [clean Ubuntu 24.04 run](analytics-dashboard-backlog.md#frontend-checks)
if working on an older host.

[Playwright](../playwright.config.ts) starts Vite at `http://127.0.0.1:5173`
and can reuse that server outside CI. Free the port if another app owns it.
Set `REACT_DASH_BASE_URL` to test an existing instance without starting Vite.

| Purpose | Command |
| --- | --- |
| Run one suite | `npm run test:e2e -- tests/e2e/analytics-dashboard.spec.ts` |
| Inspect tests interactively | `npm run test:e2e:ui` |
| Repeat the logout case on both profiles | `npm run test:e2e -- tests/e2e/auth.spec.ts -g "logs out" --repeat-each=3` |
| Rehearse a clean install | `npm run test:e2e:clean` |

The [clean runner](../scripts/test-e2e-clean.cjs) copies tracked and nonignored
untracked files to a temporary directory, installs dependencies and Chromium
with a fresh cache, runs in CI mode with its own server and no Sales support
key, then removes the copy and reports. It needs a free port and browser
system dependencies.

## Live Sales tests

Follow the [local Sales setup](../README.md#load-the-sales-api). Supply keys
through the test process environment. `SALES_EVENT_ID` overrides the seeded
UUID. The [shared helper](../tests/e2e/salesApiFlow.ts) selects Portuguese.

| Run | Expectations |
| --- | --- |
| `npm run test:e2e -- tests/e2e/sales-api.spec.ts` | The intercepted case always runs. Set `SALES_SUPPORT_API_KEY` to enable the live KPI, grid, funnel and overflow checks on both profiles. |
| `npm run evidence:sales-api` | Requires the support key and populated data. Checks downloaded JSON against the response, both CSV headers and both chart PNG signatures. |
| `npm run test:e2e -- tests/e2e/portfolio.spec.ts` | Requires a separate single-sale dataset and the variables below. |

[Evidence capture](../tests/e2e/sales-api-evidence.spec.ts) clears the key
field before saving screenshots of the desktop page, events table, funnel,
dark theme and mobile viewport. Find the five screenshots and five downloads
in `evidence/sales-api-dashboard` or set `EVIDENCE_OUTPUT_DIR`. Keep artifacts
outside version control and record the data source. The live API and evidence
specs disable traces and video. Review failure screenshots before sharing.

### Portfolio dataset

Use a disposable Sales database with one completed sale worth R$200, two
issued tickets and one check-in for the selected event. Skip the 50-sale
generator for this test. Set `PORTFOLIO_SALE_ID` to that sale's UUID and
supply `SALES_SUPPORT_API_KEY` and `SALES_CHECK_IN_API_KEY`.

[The suite](../tests/e2e/portfolio.spec.ts) skips without a sale ID or support
key. A missing check-in key fails the role test. It verifies an empty event,
the exact KPIs, the sale in JSON and CSV, HTTP 403 with the check-in key,
recovery with the support key and key removal on reload. Screenshots, traces
and video are disabled.

## Style units

Use `rem` for spacing, sizes, borders, radii and breakpoints. If a browser
or library API requires pixels, add `px-ok` and a short reason beside the
exception. [The checker](../scripts/check-style-units.cjs) scans additions
under `src/` since the merge base with `origin/main` plus staged, unstaged and
untracked changes. Override the base with `STYLE_UNITS_BASE=<ref>`.

## Continuous integration

[CI](../.github/workflows/ci.yml) runs on PRs and pushes to `main` with Node
22, full Git history, the full suite and style checks. It compares whitespace
against `origin/main...HEAD`, installs Chromium with `--with-deps` and runs
one browser worker. Failed runs retain available reports for seven days.

Playwright retries twice in CI and never by default locally. Check the HTML
report in CI, first-retry trace and failure screenshots or videos. The
[auth suite](../tests/e2e/auth.spec.ts) retains traces on failure even locally.
Its logout case has a 60-second timeout. See [CFX10](analytics-dashboard-backlog.md#cfx10-desktop-login-timeout).

## Known warnings

- JSDOM lacks real chart dimensions. App tests mock responsive charts and
  [setupTests](../src/setupTests.ts) supplies a ResizeObserver mock. If size
  warnings return, inspect the mocks and confirm PNGs in Playwright.
- Vite may flag large chunks from MUI, Data Grid and Recharts. Inspect current
  build output. `npm run preview` serves the generated `dist/` locally.
