# shadcn registry CSS flattening and basename uniqueness

Sprout publishes a shadcn-compatible component registry (`tools/registry/build.mjs`) served at `/r/<name>.json`. The shadcn CLI rewrites imports and merges CSS into a consumer's Tailwind stylesheet using heuristics that impose strict constraints on registry output.

## Invariants

- **Unique target basenames**: shadcn rewrites imports to whichever installed file shares its basename. Every registry target path must therefore have a unique filename across the registry.
- **Flattened nested at-rules and cascade order**: shadcn emits nested at-rules as siblings of their parent rule rather than preserving nesting. The registry builder flattens nested CSS before converting rules into shadcn's nested JSON format, while preserving the cascade position of repeated selectors despite JavaScript object key uniqueness.
- **No top-level at-rules with direct declarations**: shadcn treats declarations inside a top-level at-rule as nested rules, producing invalid CSS. The build fails explicitly if a stylesheet contains a top-level at-rule with direct declarations.
- **Keyframes inside `@layer`**: shadcn relocates top-level `@keyframes` into `@theme`, where Tailwind CSS 4 strips any keyframes not referenced by an `--animate-*` token. Placing `@keyframes` inside `@layer` keeps them emitted as written.

## Consequences

- Component stylesheets authored for Sprout must avoid top-level at-rules with direct declarations and keep custom `@keyframes` inside `@layer`.
- `tools/registry/build.test.mjs` verifies these invariants on every registry test run.
