# Analytics Dashboard Backlog

This is the active follow-up list for `react-dash`. Current product concepts
belong in [domain](domain.md), implementation structure in
[architecture](architecture.md), and required checks in the
[validation policy](testing.md#validation-policy).

The [historical planning snapshot](archive/analytics-dashboard-history.md)
preserves RD0-RD5, the original CFX1-CFX9 reports and their acceptance criteria.
It is not a current task-status authority. The verification results below
identify the backend revision and scope of the checks performed.

## Current Baseline

The local source includes the analytics contract and fixture, pure transformers,
optional API loading with fallback, JSON/CSV/PNG exports, modular Home and login
hooks, MUI sections, shared UI/utilities and Portuguese/English localization.
Desktop/mobile browser tests cover fixture navigation, intercepted API loads,
exports, fallback, auth, language and theme behavior.

The original RD0-RD5 plan is retained for context. Its old statements that the
API UI is unwired or that translations are only a text dictionary should not
be used to infer current work. Real-stack rehearsals remain separate from the
deterministic browser test suite.

## Verified Frontend Follow-ups

### CFX10 - Investigate intermittent desktop login timeout

- Observation: on 2026-11-23, the desktop Chromium logout test timed out after
  30 seconds waiting for the login button during the baseline E2E run, while
  the backend was being built and tested concurrently. The mobile version
  passed. The baseline run ended with 29 passed, one failed and two skipped.
  A subsequent isolated retry passed on both desktop and mobile; the cause
  of the first timeout has not been established.
- Investigate whether resource pressure or application startup causes the
  delay; preserve the login and logout assertions when correcting any issue.
- Completion evidence: repeated desktop and mobile E2E runs under a documented
  environment, with the login/logout flow passing and any root cause recorded.
- Local evidence: `../evidence/overall-e2e-2026-11-23/react-e2e-fixture.log`
  from the project directory. This is a local artifact, not a versioned file.

### CFX5 - Reproducible Live API Evidence (verified)

- On 2026-12-01, an isolated local Sales stack at backend commit `3c7e7dc`
  generated 50 sales with no generator errors. The live export contained 470
  events and used the `sales-analytics-export.v1` schema.
- `npm run evidence:sales-api` passed against that stack. It produced five
  non-empty dashboard screenshots, two chart PNGs, JSON and both CSV exports;
  the test compared the JSON download to the API response. Evidence was kept
  outside tracked files.
- `npm run test:e2e` also passed all 32 tests with the local API enabled,
  including live API checks on desktop and mobile profiles.
- The host was Ubuntu 20.04, which the installed Playwright version does not
  support directly. The run used its managed Chromium with
  `PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu22.04-x64`. Clean browser setup was
  verified separately under CFX6.
- Original details: [CFX5](archive/analytics-dashboard-history.md#cfx5---automatizar-evidencias-visuais-da-api-local).

### CFX6 - Verify Clean Playwright Setup (verified)

- On 2026-12-01, a fresh checkout in a Playwright 1.63 Ubuntu 24.04 container
  ran `npm ci`, `npm run test:e2e:install` and `npm run test:e2e` with a new,
  empty browser cache and no hardcoded browser executable. The suite passed
  30 tests; the two real Sales API cases skipped without credentials.
- The container supplied browser system dependencies; it was not a bare OS
  installation. The [CI run for PR #41](https://github.com/VarnerDamascenoJr/react-dash/actions/runs/46756582080)
  also passed after installing Chromium and its system dependencies.
- Ubuntu 20.04 on the host was not directly supported by the installed
  Playwright version. See [browser setup](testing.md#browser-setup).
- Original details: [CFX6](archive/analytics-dashboard-history.md#cfx6---tornar-playwright-local-reprodutivel).

### CFX7 - Reduce Chart Test Warnings (verified)

- On 2026-12-01, all 82 unit tests passed without Recharts dimension warnings.
  The existing App tests mock the two responsive chart components because
  JSDOM does not calculate their dimensions.
- The existing browser test for chart exports passed on desktop and mobile,
  checking both generated PNG files. The browser tests use the real charts.
- Original details: [CFX7](archive/analytics-dashboard-history.md#cfx7---reduzir-ruido-de-recharts-nos-testes-unitarios).

### CFX8 - Show Recent Events First (verified)

- On 2026-12-03, the existing table was confirmed to start with the most
  recent events first, with timestamps compared as instants across offsets.
- The transformer tests passed and confirm that event rows and CSV rows retain
  the source order. Browser tests passed on desktop and mobile, checking the
  initial order, manual ascending sorting, and original JSON and CSV order.
- The browser run used the Ubuntu 22.04 compatibility override on an Ubuntu
  20.04 host; see [browser setup](testing.md#browser-setup).
- Original details: [CFX8](archive/analytics-dashboard-history.md#cfx8---mostrar-dados-mais-recentes-na-tabela-analitica-por-padrao).

## Cross-repository Verification

The following checks were verified on 2026-12-03 against
`sales-event-project` main at `3c7e7dc`. They were already implemented before
these verification runs.

| ID | Owner | Verification result |
| --- | --- | --- |
| CFX1 | `sales-event-project` | Verified: extreme-demand serialization and live export; details below. |
| CFX2 | `sales-event-project` | Verified: route tests return a JSON `500` for an unencodable document and check safe logging; dashboard unit and desktop/mobile browser tests cover an empty `200` fallback. |
| CFX3 | Both repositories | Verified: documentation uses `dev-support-key`; the isolated-stack smoke returned `200` for that seeded key and `401` for an invalid key. |
| CFX4 | `sales-event-project` | Verified: generator unit tests passed; an isolated run created 50 sales without errors and yielded 470 analytics events. The binary was compiled in a container and the launcher was tested separately. |
| CFX9 | Both repositories | Verified: a disposable Postgres integration test covered repeatable reset, unrelated inventory, atomic failure and isolation of issued tickets by run. |

CFX1 verification used `sales-event-project` main at `3c7e7dc`. Its focused
analytics tests passed for extreme demand, non-finite probability inputs and
serialization of complete documents with extreme demand or sufficient stock.
In an isolated stack, a 50-sale dataset produced 470 events; the API and CLI
both returned valid `sales-analytics-export.v1` JSON with `limit=10000`, and a
desktop browser loaded the same API limit successfully. The limit was 10,000;
the generated dataset itself contained 470 events, not 10,000.

All CFX1-CFX9 follow-ups listed here have been verified; no implementation
task remains in this list. The CFX2 browser check used the Ubuntu 22.04
Playwright compatibility override on the Ubuntu 20.04 host.

Original reports:
[CFX1](archive/analytics-dashboard-history.md#cfx1---corrigir-nan-no-export-analitico-grande-do-sales),
[CFX2](archive/analytics-dashboard-history.md#cfx2---fazer-a-api-nao-responder-200-vazio-em-falha-de-json),
[CFX3](archive/analytics-dashboard-history.md#cfx3---unificar-chaves-demo-documentadas-e-seeds-locais),
[CFX4](archive/analytics-dashboard-history.md#cfx4---criar-script-versionado-para-massa-de-dados-de-demo),
[CFX9](archive/analytics-dashboard-history.md#cfx9---isolar-estado-de-demo-entre-execucoes).

## Product Boundaries

Keep fixture-first behavior, the `sales-analytics-export.v1` contract, optional
Sales API access and browser-side exports. The domain navigation can continue
to target sections of the single dashboard route; dedicated screens require
an actual product need.

Production authentication, PDF reports, backend schema changes, direct
observability-system ingestion and automatic statistical conclusions beyond
the contract are outside this backlog's current scope. Legacy user/product
screens are not the active analytics product.

## Closing Work

Follow the [validation policy](testing.md#validation-policy) for frontend
changes and the owning repository's instructions for backend changes. Use the
[demo checklist](demo-checklist.md) for real-stack rehearsal. Record the date,
observed result and relevant evidence when closing a follow-up; preserve
historical details in the archive rather than copying old plans into active
instructions.
