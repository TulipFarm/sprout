# Sprõut — Agent Guide

`CLAUDE.md` symlinks `AGENTS.md` — always edit `AGENTS.md`.

Open-source (MIT) React 19 component library (`@tulipfarm/sprout`) built on Base UI primitives and Tailwind CSS 4. Neutral default theme, tree-shakable per-component entry points, and complete state coverage (busy, blocked, invalid, empty, loading, keyboard, screen reader).

## Architectural Invariants

1. **Strictly OSS-clean:** public MIT repository — never include private product code, internal tickets, customer details, or internal links.
2. **Design & terminology consistency:** read [DESIGN.md](DESIGN.md) and [GLOSSARY.md](GLOSSARY.md) before changing component APIs, tokens, or states.
3. **Tree-shakable exports & CSS cascade:** every component ships its own subpath export (`@tulipfarm/sprout/<name>`) and optional per-component stylesheet. Never leak global body styles or break `styles.css` import ordering.
4. **Accessibility & state completeness:** build on Base UI primitives; cover keyboard navigation, ARIA labels, focus management, and busy/blocked/invalid/empty/loading states.
5. **Conventional Commits & automated releases:** `commitlint` enforces `feat:`, `fix:`, `docs:`, `chore:`; releases run via `pnpm release` (`pnpm release:dry` for a dry run, `release-it`). Never hand-edit `CHANGELOG.md`.
6. **Verify UI visually before updating tests:** inspect visual/interactive changes in `pnpm dev` or `pnpm board` before updating visual/browser snapshots.
7. **No code comments:** `sprout/no-comments` in `.oxlintrc.json` (`tools/lint/comment-ratchet.json`) bans non-directive comments in JS/TS/JSX/TSX. Keep only compiler, bundler, test-runner, and linter directives (`oxlint-disable`, `@ts-expect-error`, `@__PURE__`, `@vitest-environment`) and shebangs. Record non-obvious architectural, focus, or CSS-layering invariants in `docs/adr/`.

## Repository Layout

```
packages/sprout/src/
  components/         Per-component modules & stylesheets (`@tulipfarm/sprout/<name>`)
  styles/             Design tokens & base CSS layers (`styles.css` import order is load-bearing)
  a2ui/               A2UI schema/rendering primitives
  internal/           Internal shared hooks & utilities (not public API)
  index.ts            Package barrel
apps/                 Docs site (`@sprout/docs`)
tools/                Component board, bundle-size measurement, registry builder, lint plugins
tests/                Tarball install smoke test (`tests/install.ts`) & registry verification
docs/                 Component reference (`docs/components.md`), guides, `docs/adr/`
```

## Commands

Prerequisites: Node >= 22.22.0, pnpm `11.5.3`. Commit `pnpm-lock.yaml` with dependency changes.

```sh
pnpm install --frozen-lockfile
pnpm dev                # build @tulipfarm/sprout and start docs dev server
pnpm board              # local component board
pnpm build              # build library and docs
pnpm format             # Oxfmt (not Prettier)
pnpm lint               # oxfmt --check + oxlint --deny-warnings
pnpm typecheck          # typecheck library, build, and typecheck docs
pnpm test               # Vitest unit tests
pnpm test:browser       # Vitest browser + touch projects
pnpm test:visual        # Vitest visual regression tests
pnpm test:docs          # Playwright docs tests
pnpm test:registry      # registry build & verification tests
pnpm test:size          # bundle-size tests (`pnpm size` to measure)
pnpm test:install       # tarball install smoke test
```

## Git Workflow

Work in a feature branch and open a PR against `main`; squash-merge once CI passes.
