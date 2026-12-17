# AGENTS.md

Guidance for AI agents and contributors working in this Nuxt project.

## Project structure

This project uses Nuxt layers. Shared code and features live in layers under `layers/`.

- `layers/<neutral>`: a neutral shared layer (named `core` by convention, with `$meta.name` matching it). Holds utilities, composables, shared types and contracts, shared components, and server helpers.
- `layers/<feature>`: feature layers, each with its own components, pages, and server routes. Layer folders use a numeric prefix for priority, e.g. `1.billing`.
- `app/`: project shell only, such as `app.vue`, `error.vue`, `app.config.ts`, layouts, and global CSS.
- `tests/`: application-level tests, split by environment into `unit/`, `feature/`, and `e2e/`. Layer-specific tests live in `layers/<layer>/tests/`.
- `vitest.config.ts`: defines the Vitest projects and their include globs.
- `eslint.config.mjs`: enforces the dependency rules below.

## Dependency rules

- The neutral layer must not extend or import from any other layer.
- Feature layers may import from the neutral layer and from layers declared in their `extends`.
- Feature layers must not import from other feature layers unless they are declared in `extends`.
- Declare every dependency with `extends` in the layer's `nuxt.config.ts`. Do not add a dependency without updating `extends`.
- Do not use dynamic imports across layers.

## Imports

- Inside a layer, use relative paths for files in the same layer.
- From a feature layer to the neutral layer, use the named alias, e.g. `#layers/core/app/...`.
- Do not use `~/` or `@/` inside `layers/`. They resolve to the project, not the layer.
- Share types across layers with `import type` from the neutral layer. Keep types used by a single feature in that feature's layer.

## Layer configuration

- Every layer's `nuxt.config.ts` sets `$meta.name` to the layer name without the numeric prefix.
- Use `fileURLToPath` and `import.meta.url` for any path in a layer's `nuxt.config.ts`.
- Disable a module inherited from a layer with its config key, e.g. `image: false`.

## Components, pages, and server

- Components go in `app/components/` inside their layer. Nested folders become prefixes in the component name.
- Pages go in `app/pages/`. Check that two layers do not define the same route.
- API routes go in `server/api/` inside the owning layer. Shared server helpers go in the neutral layer's `server/utils/`.

## Testing

The project uses Vitest with `@nuxt/test-utils`. `vitest.config.ts` defines three projects, and a test file's location decides its environment:

- `unit`: plain Node, no Nuxt runtime. Matches `tests/unit/` and `layers/*/tests/unit/`.
- `feature`: Nuxt environment via `defineVitestProject`. Matches `tests/feature/` and `layers/*/tests/feature/`.
- `e2e`: plain Node against a built and running app. Matches `tests/e2e/`.

Commands:

- `pnpm test` runs every project.
- `pnpm test:unit`, `pnpm test:feature`, and `pnpm test:e2e` run a single project.
- `pnpm test:watch` runs Vitest in watch mode.

Rules:

- Each test file must match exactly one project. Never pick the environment with a `// @vitest-environment` comment.
- `unit` tests must not rely on Nuxt auto-imports or composables; import what they need explicitly.
- Inside a layer, import that layer's code with relative paths. Cross-layer imports are allowed only in `tests/` folders, thanks to the `project/tests-cross-layer-imports` override in `eslint.config.mjs`.
- Use `mountSuspended` from `@nuxt/test-utils/runtime` for component tests in `feature`, and `setup()` with `$fetch` from `@nuxt/test-utils/e2e` for `e2e`.
- `happy-dom` provides the DOM for the Nuxt environment and `@vue/test-utils` backs `mountSuspended`.
- `tests/` and `layers/*/tests/` join the Nuxt app TypeScript context through `typescript.tsConfig.include` in `nuxt.config.ts`.
- `test:e2e` builds and starts the app, so it is the slowest project.

CI (`.github/workflows/ci.yml`) runs lint, typecheck, and the full test suite.

## Verification before finishing a change

1. Run `nuxt prepare`, then the lint, test, build, and type check commands. Use the matching Vitest project for the change when a full run is too slow.
2. Open the affected routes and check the browser console for `Failed to resolve component`.
3. Confirm no `~/` or `@/` imports were added inside `layers/`.
4. Confirm no new cross-feature imports were added.