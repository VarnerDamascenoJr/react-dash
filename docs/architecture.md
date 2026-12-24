# Dashboard architecture

[Home](../src/pages/home/Home.tsx) reads one active Sales document, memoizes
[transformations](../src/analytics/transformers.ts) and passes prepared rows,
metrics and callbacks to [dashboard sections](../src/pages/home/components/).
The [analytics module](../src/analytics/index.ts) owns the contract, API client,
sample, calculations and export rules. Sales owns the backend and database.

```mermaid
flowchart LR
    Open[Open dashboard] --> Sample[Local fixture]
    Load[Load API] --> Sales{Sales response}
    Sales -->|Request or format error| Sample
    Sales -->|Valid, including empty| Active[Active document]
    Sample --> Active
    Active --> Views[KPIs, charts and grid]
    Active --> Files[JSON and CSV]
    Views -->|Chart SVG| PNG[PNG]
```

The UI uses MUI 5, Data Grid 6, Recharts and Sass. Vite builds the static app.
The repository defines [CI](testing.md#continuous-integration) and leaves
production hosting and API routing to the deployment.

## Routes and login

[main.tsx](../src/main.tsx) wraps [App](../src/App.tsx) in the auth and theme
providers. App initializes translations and mounts BrowserRouter.
[AppRoutes](../src/routes/AppRoutes.tsx) defines two screens.

- `/` renders Home inside [DashboardLayout](../src/components/layout/DashboardLayout.tsx).
  The sidebar links to [sections](../src/pages/home/sections.ts) on this page.
  Unknown paths redirect to `/` once signed in.
- `/login` redirects signed-in users to `/`. For signed-out visitors, the
  [route guard](../src/components/auth/ProtectedRoute.tsx) saves the requested
  location. [getLoginRedirect](../src/pages/login/loginRedirect.ts) restores
  the path, query and fragment after login. Invalid paths, external destinations
  and login loops fall back to `/`.

[useLoginForm](../src/pages/login/hooks/useLoginForm.ts) checks native form
validity and locks edits and duplicate submissions while pending.
[AuthContext](../src/context/authContext.tsx) trims both inputs, lowercases
the email and compares them with the [demo settings](../src/config/auth.ts)
after 400 ms. The form distinguishes invalid credentials from other failures
and clears feedback on edit. The profile role is for display. Sales checks
API permissions separately.

## State and storage

| Lifetime | Data | Behavior |
| --- | --- | --- |
| `react-dash.auth.user` | Name, email, avatar and role | Direct `localStorage` access. Malformed JSON can interrupt startup. Blocked storage can also break login or logout. Signing out removes the entry. |
| `react-dash.analytics.settings` | Base URL, event UUID, start, end and limit | [Settings](../src/config/salesApi.ts) persist on edit. On restore, valid limits round down to integers and invalid limits default to 2,000. |
| `react-dash.language` | Language code | [Preferences](../src/i18n/preferences.ts) recognize `en` and `en-US` as English. Other values resolve to Portuguese. |
| Home state | API key, active document, loading state and feedback | Cleared on unmount. The key stays in memory across requests until edited or cleared. |
| Theme provider | Light or dark | Sidebar sets `LIGHT` or `DARK`. Navbar dispatches `TOGGLE`. [Dark styles](../src/style/dark.scss) use `.app.dark`. Reload resets the theme. |

Settings and language use [storage helpers](../src/utils/storage.ts).
Unavailable or malformed reads return `null` and failed writes return `false`.
Callers validate input, choose defaults and select fields to persist.
If sections become separate routes, decide where to keep the active document
before moving them. Leaving Home currently discards its state.

## Loading data

1. [useSalesAnalytics](../src/pages/home/hooks/useSalesAnalytics.ts) restores
   settings and opens the [sample](../src/analytics/fixtures.ts). Editing
   filters leaves the current results untouched until **Load API**.
2. The [client](../src/analytics/api.ts) trims the base URL, strips trailing
   slashes and calls `GET /analytics/export`. It omits blank `salesEventId`,
   `start` and `end` values and sends `limit` when defined. Requests accept
   JSON and include `X-API-Key` only for a nonblank key.
3. The client checks for `schemaVersion` equal to `sales-analytics-export.v1`,
   `events` and `windows` arrays, and truthy `summary` and `source`. Nested
   fields still depend on the [Sales contract](../src/analytics/analytics.types.ts).
4. Network errors, HTTP failures, empty bodies (even HTTP 200), invalid JSON
   and failed contract checks replace any previous API result with the sample.
   The header shows the source and a translated reason. A valid empty export
   stays in API mode and shows zero counts.

See [Sales setup and troubleshooting](../README.md#load-the-sales-api) for
filter bounds, proxy configuration and role requirements.

## Metrics and charts

| KPI | Calculation for the active document |
| --- | --- |
| Collected events | `summary.eventCount`, falling back to `events.length` when the count is zero or absent |
| Completed sales | Count distinct IDs from `sale.*` events with `COMPLETED` status and approved `payment.processed` events. For a completed sale missing `saleId`, use `eventId` then `occurredAt`. Payments need a sale ID to count here. |
| Observed revenue | Sum `amountCents` for every approved `payment.processed` event, including repeat payments. Missing amounts contribute zero. |
| Tickets issued | Sum `quantity` on `ticket.issued` events. A missing or nonpositive quantity counts as one. |
| Check-ins | Apply the same quantity rule to `checkin.completed` events. |

[Charts](../src/pages/home/components/AnalyticsCharts.tsx) show total events
in `5m` windows sorted by `windowStart` and the distribution from
`summary.eventTypeCounts`. The window header shows the last bucket's count.
Multiple window sizes can cover the same events, so adding all window totals
can double-count activity.

[Insight panels](../src/pages/home/components/InsightPanels.tsx) show conversion
probability for the first five flattened funnel steps and median time (p50)
per survival analysis. A missing median displays as `-`. Missing analyses
show empty states. Use the full JSON for trials, successes, confidence bounds,
posterior estimates, censored observations and other percentiles.

[EventsTable](../src/pages/home/components/EventsTable.tsx) starts with five
rows per page, newest first. It compares parsed instants across timezone
offsets. Users can re-sort without changing the underlying data.

## Downloads

[useAnalyticsExports](../src/pages/home/hooks/useAnalyticsExports.ts) builds
files on demand. Names follow `sales-events-YYYY-MM-DD-<suffix>.<ext>` using
the first ten characters of `generatedAt` or today's UTC date if absent.

| Suffix | Contents |
| --- | --- |
| `export.json` | Complete active document, including an empty result |
| `events.csv` | One row per event in source order, including request, correlation and transaction IDs |
| `windows.csv` | All window sizes in source order. Count maps use sorted `key:value` pairs separated by a pipe. |
| `events-chart.png` and `event-types-chart.png` | Current localized series and distribution charts |

CSV and PNG buttons require data for their respective exports.
[PNG rendering](../src/analytics/exporters.ts) converts the chart SVG to an
image, draws it on a white canvas and saves a blob. Missing SVG, image,
canvas and encoding failures have distinct feedback codes.
[CSV escaping](../src/utils/csv.ts) and [browser downloads](../src/utils/download.ts)
are shared. Revoke temporary object URLs after use.

## Coding conventions

Keep feature policy with its owner. Examples include login redirects, Sales
fallback, KPI calculations and export filenames. Use [utilities](../src/utils/)
for reusable functions independent of React state. Prefer existing MUI controls
over wrappers that only rename props.

Import [shared UI](../src/components/common/) directly from its owning folder.
Keep styles, types and tests alongside the components. Use
[rem for new styles](testing.md#style-units).

| Folder | Reusable components |
| --- | --- |
| `branding` and `controls` | `Brand`, `LanguageSelector` and `TooltipIconButton` (one label for tooltip and accessible name) |
| `layout` | `SectionPanel` for headers and metrics, `PageIntro` for legacy introductions with global [styles](../src/index.css) |
| `data-display` and `feedback` | `MetricList` and `EmptyState` receive formatted values and messages |
| `charts` | `ChartPanel`, `TimeSeriesAreaChart` and `VerticalDistributionBarChart` accept generic series and formatters |

### TypeScript

- Keep props, state and aliases in one `<context>.types.ts` per context.
  For example, [Home](../src/pages/home/home.types.ts) owns section props,
  [login](../src/pages/login/login.types.ts) owns feedback and
  [auth](../src/auth/auth.types.ts) owns credentials.
- Use `interface` for named object contracts and `type` for unions, tuples
  and mapped types. Omit `I` prefixes. Infer local details and hook returns.
  Name shared contracts and derive types from constants where appropriate.
- Use `import type` or a `type` specifier. Keep runtime dependencies out of
  type files. `SalesAnalyticsApiFailure` describes the shape implemented by
  `SalesAnalyticsApiError`, which supports `instanceof` at runtime.
- Import analytics contracts through the [public module](../src/analytics/index.ts).
  Keep wire data, view models and CSV rows distinct. Stored settings and
  optional query parameters also have different defaults and constraints.
- [ChartDataKey](../src/components/common/charts/charts.types.ts) limits keys
  to fields of the expected type. Run `npm run typecheck` to verify the
  [compile-time assertions](../src/components/common/charts/chart.types.test.ts).

## Localization

[i18next](../src/i18n/index.ts) initializes synchronously with bundled
[Portuguese and English catalogs](../src/i18n/locales/). Portuguese is the
default and fallback. Use `useTranslation('home')` for analytics, `shell` for
navigation, `login` for authentication and `list` for the legacy introduction.

1. Add matching nonempty keys to both languages. The [type definitions](../src/i18n/i18n.types.ts)
   use Portuguese resources and `strictNullChecks`. `AppLanguage` derives
   from `supportedLanguages`.
2. Translate whole sentences and interpolate values, for example
   `t('header.generated', { service, date })`. Pass `count` for plurals.
   Include `_zero` for zero events and Portuguese `_many` for counts such as
   one million.
3. Store feedback codes and translate at render time. Changing language updates
   existing messages, HTML `lang`, grid headers, menus and pagination without
   repeating requests or downloads, clearing the key or resetting filters.
4. Use [useAnalyticsFormatters](../src/pages/home/useAnalyticsFormatters.ts)
   for [cached Intl formatters](../src/utils/formatters.ts). Dates use the
   browser timezone and currency stays in BRL. Preserve identifiers, provider
   values and JSON/CSV fields across locales.

## Legacy screens

List, New and Single remain outside the route tree. [User deletion](../src/components/datatable/Datatable.tsx)
only changes local rows. [New](../src/pages/new/New.tsx) previews files and
renders [user and product fields](../src/formSource.ts) with default browser
submission and no save handler. The old widgets and spending chart use fixed
examples. Keep these separate from Sales metrics.
