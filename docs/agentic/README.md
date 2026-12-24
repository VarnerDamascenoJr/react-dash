# Agent workflows

Start with [AGENTS.md](../../AGENTS.md) and the [guide index](../README.md).
Choose the relevant [React work mode](react-expert-skills.md) and follow
the [validation policy](../testing.md#validation-policy). The project
[configuration](../../.codex/config.toml) enables both [local skills](../../.agents/skills/)
by name. Keep shared instructions here and update them when workflows change.

## Graphify

For nontrivial code changes, especially broad refactors or changes to the
Sales contract, index or update the checkout first. Inspect dependencies
and verify findings in source. Skip graph extraction for documentation edits.
If the external wrapper is unavailable, inspect source directly and report
the limitation.

From the project root, with the local wrapper installed, use

```bash
graphify="$HOME/.codex/skills/graphify-local/scripts/graphify-local.sh"
"$graphify" index "$PWD"
"$graphify" query "$PWD" "Which components consume analytics data?"
"$graphify" affected "$PWD" "SalesAnalyticsDocument"
"$graphify" explain "$PWD" "Home()"
"$graphify" update "$PWD"
```

Run the final update after editing. Recheck affected symbols for contract
or orchestration changes. Summarize findings at handoff. Keep generated
graphs, logs, metadata and config outside the repository. Do not add
Graphify dependencies, hooks or `.graphifyignore`.

## External documentation

Check relevant local source, guides, [dependencies](../../package.json) and
[locked versions](../../package-lock.json) first. Retrieve official guidance
when requested, when local evidence is incomplete, or when a decision depends
on current practices, version behavior, library errors, new dependencies,
configuration or integrations. Skip retrieval for routine edits with
sufficient local evidence.

Start with the [lookup helper](../../scripts/lib-rag.cjs). It uses the
[approved sources](external-doc-sources.json) at this exact path and needs
no provider key. Search by version, API or error text and runtime context.

```bash
npm run rag:sources -- react
npm run rag:fetch -- --library React
npm run rag:fetch -- --library React --url https://react.dev/reference/react/useMemo
npm run rag:query -- "React useMemo dependencies" --library React
```

- Custom URLs must share a registered origin for that library. Keep the
  source map aligned with dependencies. Update the lockfile on upgrades
  and refresh affected snapshots with `npm run rag:fetch -- --library React --refresh`.
- The lexical search cache defaults to `~/.cache/react-dash-lib-rag`.
  Override `REACT_DASH_LIB_RAG_CACHE` for isolated runs.
- Prefer official reference pages and release notes for the installed
  version. Consult issues only for gaps and identify community material
  as secondary evidence.
- Link sources used, explain the local decision and report validation.
  Document lasting project rules only. Keep fetched material and secrets
  out of the repository. Avoid crawlers, vector databases or runtime
  retrieval infrastructure unless explicitly requested.
