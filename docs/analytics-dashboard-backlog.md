# Analytics dashboard backlog

## CFX10 Desktop login timeout

**Open.** On 2026-11-23, desktop Chromium timed out after 30 seconds waiting
for the login button in the logout test. A backend build and tests were running
concurrently. Mobile passed. The run finished with 29 passes, one failure and
two skips. An isolated retry passed on both profiles.

On 2026-12-05, commit `b84495f` enabled failure traces for the
[auth suite](../tests/e2e/auth.spec.ts) and raised the logout timeout to
60 seconds. The cause remains unknown.

[Repeat the logout case](testing.md#browser-setup) on both profiles in
isolation and under concurrent load. Record the environment, timings and
results. Inspect traces for startup or navigation delays, preserve all
login/logout assertions and document any cause found before closing.
The original local log was `../evidence/overall-e2e-2026-11-23/react-e2e-fixture.log`.

## Verified follow-ups

These dated results describe earlier runs. See the [original reports and
acceptance criteria](archive/analytics-dashboard-history.md) for context.

### Frontend checks

| ID | Date | Result |
| --- | --- | --- |
| CFX5 | 2026-12-01 | Sales `3c7e7dc` generated 50 sales and 470 events without generator errors. All 32 browser tests passed with Sales enabled. Evidence included five screenshots, two chart PNGs, both CSVs and JSON matching the response. |
| CFX6 | 2026-12-01 | Fresh checkout, Playwright 1.63 Ubuntu 24.04 container with system dependencies and empty browser cache. Managed Chromium passed 30 tests and skipped two live cases. [PR #41 CI](https://github.com/VarnerDamascenoJr/react-dash/actions/runs/46756582080) also passed after installing system dependencies. |
| CFX7 | 2026-12-01 | All 82 unit tests passed without Recharts size warnings. Both profiles exported both real charts. |
| CFX8 | 2026-12-03 | Transformer and browser tests confirmed newest-first ordering across offsets, manual ascending sorting and unchanged source order in JSON and CSV. |

The CFX5, CFX8 and CFX2 browser runs used managed Chromium with
`PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu22.04-x64` on an unsupported Ubuntu
20.04 host. Use the [standard setup](testing.md#browser-setup) for new runs.

### Sales integration

Verified on 2026-12-03 against `sales-event-project` main at `3c7e7dc`.

| ID | Owner | Result |
| --- | --- | --- |
| CFX1 | Sales | Extreme demand, nonfinite inputs and full-document serialization tests passed. The API and CLI produced valid v1 JSON and desktop loaded the API with `limit=10000`. The dataset contained 470 events from 50 sales. |
| CFX2 | Sales and dashboard | Unencodable documents produced JSON 500 responses with safe logs. Unit and desktop/mobile tests covered fallback on empty 200 responses. |
| CFX3 | Both | The documented seeded support key returned 200 and an invalid key returned 401. |
| CFX4 | Sales | Generator tests passed. A container-built binary generated 50 sales and 470 events without errors. The launcher was tested separately. |
| CFX9 | Both | Disposable Postgres tests verified repeatable inventory reset, preservation of unrelated stock, atomic failure and ticket isolation between runs. |

## Scope and closure

Keep the [dashboard](architecture.md) reproducible from the fixture with
optional Sales access and browser exports. Dedicated routes need a product
use case. Production auth, PDF reports, backend schema changes, direct
observability ingestion and statistical conclusions beyond the contract
remain outside this backlog.

Follow the [validation policy](testing.md#validation-policy) and the owning
repository's instructions for backend changes. Record the date, revision,
environment, observed result and evidence when closing work.
