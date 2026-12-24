# React work modes

## Shared rules

Start with [AGENTS.md](../../AGENTS.md) and the [project README](../../README.md).
Choose the smallest applicable mode. These modes guide a single assistant.
Follow [coding conventions](../architecture.md#coding-conventions) and the
[validation policy](../testing.md#validation-policy). In Codex, use
`$react-front-test-runner` after every frontend implementation.

Check [Graphify](README.md#graphify) for nontrivial code changes. Consult
[external documentation](README.md#external-documentation) before changing
library configuration or relying on uncertain library behavior.

## React Dashboard Architect

Trace [routes](../../src/routes/AppRoutes.tsx), [layout](../../src/components/layout/DashboardLayout.tsx)
and [Home](../../src/pages/home/Home.tsx) before changing navigation or state.
Preserve login guards and section links unless a dedicated screen is requested.
Keep data shaping in analytics and pass prepared views to components. Extract
orchestration only where it simplifies Home.

## React Analytics UI Specialist

Compare [transformers](../../src/analytics/transformers.ts) with
[sections](../../src/pages/home/components/), [styles](../../src/pages/home/home.scss)
and [translations](../architecture.md#localization). Make the source, loading,
failure and empty states visible. Keep chart, grid and control dimensions
stable on mobile and desktop. Prefer MUI controls and follow the
[style rules](../testing.md#style-units). Check library guidance for chart
internals and browser exports.

## React Test Engineer

Follow the [test strategy](../testing.md#strategy). Use Vitest for logic,
client behavior and components. Keep [browser flows](../../tests/e2e/)
deterministic with fixtures, accessible selectors and optional live checks.
Review [Playwright configuration](../../playwright.config.ts) and official
runner guidance before changing test discovery, projects, retries, traces
or reports.

## React Security Boundary Reviewer

Trace [demo auth](../../src/context/authContext.tsx), [browser configuration](../../src/config/),
[requests](../../src/analytics/api.ts) and [downloads](../../src/analytics/exporters.ts).
Treat [Vite settings](../../.env.example) as public. Keep provider credentials
out of the frontend and Sales keys in memory only. Persist only nonsecret
preferences. Verify that downloads use the active document in the browser.
