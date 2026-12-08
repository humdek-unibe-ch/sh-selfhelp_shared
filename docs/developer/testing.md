# Testing and Coverage Gate

Audience: Maintainers of the shared package.
Status: active.
Applies to: `@selfhelp/shared`.
Last verified: 2026-12-07.
Source of truth: `package.json` scripts, `vitest.config.ts`, and `scripts/check-schema-parity.mjs`.

## Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Vitest suite (`vitest run --passWithNoTests`). |
| `npm run test:changed` | Run only tests affected by changed files. |
| `npm run test:coverage` | Run the suite with the blocking coverage gate. |
| `npm run check:schemas` | Run `scripts/check-schema-parity.mjs` (TS-mirror + style child-flag parity). |
| `npm run test:release` | Full gate: `headers:check`, `typecheck`, `check:schemas`, `test:coverage`, `build`. |

## Coverage gate (blocking)

`npm run test:coverage` enforces a blocking coverage gate (canonical Testing Rule 20). Per `vitest.config.ts`:

- Provider: `istanbul` (the `v8` provider double-counts files on Windows by drive-letter casing, which halves the reported number).
- Thresholds: `>= 60%` lines, functions, statements, and branches.
- Scope (`include`): the deterministic, framework-free runtime helpers both clients consume:
  - `src/interpolation/**/*.ts`
  - `src/condition/**/*.ts`
  - `src/assets/**/*.ts`
  - `src/cms-classes/classify.ts`
  - `src/utils/transformPageData.ts`
  - `src/api/rateLimit.ts`
  - `src/api/formListErrors.ts` (recognizes the 409 `stale_version`, the 422 `restore_blocked`, the 422 `invalid_form_data` and any list or write refusal by `data.reason`)
  - `src/content/formListState.ts` (the URL grammar of entry lists and data views; its tests reuse the vectors of the backend `FormListUrlStateParserTest`, so a drift between the server parser and the client helper fails here)
- Excluded: `**/__tests__/**` and `**/index.ts`. Type-only and data/registry modules are intentionally out of scope because line coverage on declarations is noise.

Every helper in the `include` list is imported by a test in this repo. When you add a new runtime helper to that scope, add its test in the same change so the bundle stays at or above the threshold.

## Schema parity

`scripts/check-schema-parity.mjs` keeps the TypeScript mirror aligned with the backend JSON schemas. It runs as part of `test:release` and is the parity check referenced by the backend plugin lock-file documentation.

It also checks style child-flag parity (F539) against the sibling backend checkout:

- For every `BASE_STYLE_REGISTRY` style with `canHaveChildren: false` that appears in `db/seed/styles.sql`, the seed must set `can_have_children = 0` and list no rows for that style in `db/seed/rel_styles_allowed_relationships.sql`.
- A violation prints a `DRIFT:` line that names the style and exits non-zero.
- A seed row the check cannot read (a line that starts with `(` but does not match the INSERT row shape, including the last row that ends in `);`) prints an `ERROR:` line and fails the check; it never passes on input it skipped.
- Seed style names still written in pre-kebab camelCase are compared after the same rename map as backend migration `Version20260618120000`.
- Registry styles that are not in the seed file (added by later migrations) are `SKIP`, not drift. Seed styles absent from the registry are drift. Plugin styles live outside `BASE_STYLE_REGISTRY` and are not checked.
