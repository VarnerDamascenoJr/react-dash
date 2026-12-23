# Documentation

| Task | Guide |
| --- | --- |
| Run the sample, connect Sales or troubleshoot login and API errors | [Project README](../README.md) |
| Trace a request or check a KPI | [Architecture](architecture.md) · [Metric definitions](architecture.md#metrics-and-charts) · [Downloads](architecture.md#downloads) |
| Change the UI | [Coding conventions](architecture.md#coding-conventions) · [Localization](architecture.md#localization) |
| Validate a change or record a demo | [Validation policy](testing.md#validation-policy) · [Browser setup](testing.md#browser-setup) · [Live Sales tests](testing.md#live-sales-tests) |
| Plan work or review past decisions | [Backlog and verification](analytics-dashboard-backlog.md) · [Historical plan](archive/analytics-dashboard-history.md) |
| Work with an assistant | [Agent workflows](agentic/README.md) · [React guidance](agentic/react-expert-skills.md) |

## Maintaining these guides

Keep each rule in one guide and link to its heading. Use relative inline links
without editor line numbers. Preserve dated history in `archive/` and keep
generated graphs and library caches outside the repository.

`npm run check:docs` checks local inline links and heading fragments in the
root README, `AGENTS.md`, `docs/` and `.agents/skills/`, including untracked
Markdown. Check renamed paths in code and plain text separately. The checker
skips external URLs, code examples, HTML and reference-style links.
