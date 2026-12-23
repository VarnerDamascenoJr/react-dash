# react-dash

Explore Sales Event activity from payment to check-in. This React 18 and
TypeScript dashboard runs entirely in the browser. It opens with a bundled
sample and can load the same `sales-analytics-export.v1` format from Sales.

## Run the demo

Use Node.js 22 (the CI version) and npm. The sample needs no backend or
environment file.

```bash
npm ci
npm start
```

Open the URL Vite prints (usually http://localhost:5173). Submit the prefilled
demo login. You can switch between Portuguese and English on either screen.

**Check the source before reading or sharing results.** With
**Dados de demonstração** / **Demo data**, the [sample](src/analytics/fixtures/sales-analytics-export.v1.json)
shows 4 events, 1 completed sale, R$100 in observed revenue, 0 tickets issued
and 1 check-in. It contains no ticket issuance event, funnel or survival data.

- Compare the five-minute chart with the event distribution. Sort the events
  table and try the light and dark themes on desktop and mobile.
- In **Exportações** / **Exports**, download the full JSON, both CSVs and
  both chart PNGs. The events CSV keeps the original order after table sorting.
- Switch languages. Check feedback, dates, currency and grid pagination.
  Reload to confirm the language persists.

## Load the Sales API

1. In the [Sales checkout](https://github.com/VarnerDamascenoJr/sales-event-project#run-locally),
   start the local stack with Docker Compose. If the shared network is missing,
   run `docker network create operational-observability-network` first.

   ```bash
   docker compose up --build -d postgres rabbitmq migrate api worker email-retry-worker
   ```

   Once the API is ready on port 8080, you can generate sales on a disposable
   stack with Go. The reset restores demo inventory and keeps previous sales.

   ```bash
   scripts/generate-analytics-demo-data.sh --sales 50 --reset-demo-inventory
   ```

2. In **Configuração** / **Settings**, check the base URL before entering a
   key. Keep `/api` for the [Vite proxy](vite.config.js). It forwards
   `/api/analytics/export` to `http://localhost:8080/analytics/export`.
   An absolute URL sends the request directly to that server.
3. Use the seeded event `11111111-1111-1111-1111-111111111111` or your event
   UUID. Optionally enter RFC3339 start (inclusive) and end (exclusive) times.
   The event limit defaults to 2,000 and accepts 1–10,000.
4. Enter a `SUPPORT` or `ADMIN` key from the
   [Sales export guide](https://github.com/VarnerDamascenoJr/sales-event-project/blob/main/docs/analytics-export.md).
   Select **Carregar API** / **Load API** after each filter change. Confirm
   **API do Sales** / **Sales API** before repeating the downloads.
5. Clear the key before taking screenshots. To test recovery, select
   **Load API** with the key blank. Confirm the error and **Demo data**
   badge. Reload to check that filters persist and the key stays blank.
   See [live Sales tests](docs/testing.md#live-sales-tests) for automated checks
   and screenshots.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Login redirects straight to the dashboard | A demo session already exists. Sign out to revisit login. |
| Login fails or startup stalls | Check the [demo settings](.env.example) and browser storage. Remove a malformed `react-dash.auth.user` entry and reload. |
| Demo data returns after an API request | Read the error before exporting. Check filters for 400, the key for 401 and its role for 403. For connection errors check the saved base URL, proxy and Sales process. |
| API source with zero events | The request succeeded. Check event ID, time bounds and generated sales. JSON remains available. |

## Configuration

Copy only the overrides you need from [.env.example](.env.example) to
`.env.local` and restart Vite. `VITE_DEMO_LOGIN_EMAIL` (lowercase) and
`VITE_DEMO_LOGIN_PASSWORD` set the prefilled login. `VITE_DEMO_USER_NAME`,
`VITE_DEMO_USER_ROLE` and `VITE_DEMO_USER_AVATAR` set the profile.
`VITE_SALES_API_BASE_URL` supplies the initial URL unless the browser has
saved one. All `VITE_*` values are public. The demo login only controls
navigation. Keep Sales keys and provider secrets out of the bundle.

See the [developer guides](docs/README.md) and run the
[required checks](docs/testing.md#validation-policy) before a demo or PR.
