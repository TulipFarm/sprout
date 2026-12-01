# AGENTS.md — Sprõut

> Open-source (MIT) React 19 component library (`@tulipfarm/sprout`) built on Base UI primitives
> and Tailwind CSS 4. Neutral default theme, tree-shakable per-component entry points, and full
> state coverage (busy, blocked, invalid, empty, loading, keyboard, screen reader).

## Hard Rules

1. **Stay strictly OSS-clean.** This is a public MIT repository. Never include private product
   code, internal tickets, customer details, or internal links.
2. **Design & terminology consistency.** Read [DESIGN.md](DESIGN.md) and [GLOSSARY.md](GLOSSARY.md)
   before designing or changing component APIs, tokens, or states.
3. **Tree-shakable exports & CSS cascade.** Every component ships its own subpath export
   (`@tulipfarm/sprout/<name>`) and optional per-component stylesheet. Do not leak global body
   styles or break `styles.css` import ordering.
4. **Accessibility & state completeness.** Build on Base UI primitives. Cover keyboard navigation,
   ARIA labels, focus management, and busy/blocked/invalid/empty/loading states.
5. **Conventional Commits enforced.** `commitlint` runs on `commit-msg` (`feat:`, `fix:`, `docs:`,
   `chore:`, etc.); releases use `release-it` (`pnpm release`). Never edit `CHANGELOG.md` by hand.
6. **Verify UI behavior before updating tests.** Inspect visual/interactive changes locally in the
   docs app (`pnpm dev`) or component board (`pnpm board`) before changing visual/browser snapshots.
7. **No code comments; record decisions in `docs/adr/`.** Non-directive comments in JS/TS/JSX/TSX
   files are banned by `sprout/no-comments` in `.oxlintrc.json` (ratchet in
   `tools/lint/comment-ratchet.json`, initialized at `{}`). Only compiler, bundler, test-runner,
   and linter directives (`oxlint-disable`, `eslint-disable`, `@ts-expect-error`, `@__PURE__`,
   `@vitest-environment`, etc.) and shebangs (`#!`) are permitted. Document non-obvious
   architectural, accessibility, focus, or CSS-layering invariants in `docs/adr/`.

## Repository Layout

| Path               | Purpose                                                               |
| ------------------ | --------------------------------------------------------------------- |
| `packages/sprout/` | `@tulipfarm/sprout` library source, styles, and unit/browser tests    |
| `apps/`            | Docs site (`@sprout/docs`)                                            |
| `tools/`           | Component board, bundle-size measurement, registry builder, stats     |
| `tests/`           | Package install (`tests/install.mjs`) and registry verification tests |
| `docs/`            | Component reference (`docs/components.md`) and guides                 |

## Commands & Verification

Prerequisites: Node >= 22.22.0, pnpm `11.5.3`.

```sh
pnpm install --frozen-lockfile
pnpm dev                # build @tulipfarm/sprout and start docs dev server
pnpm board              # run local component board
pnpm build              # build library and docs
pnpm format             # format with Oxfmt (not Prettier)
pnpm lint               # Oxfmt check + Oxlint (--deny-warnings)
pnpm typecheck          # typecheck library, build, and typecheck docs
pnpm test               # Vitest unit tests
pnpm test:browser       # Vitest browser + touch projects
pnpm test:visual        # Vitest visual regression tests
pnpm test:docs          # Playwright docs tests
pnpm test:registry      # registry build and verification tests
pnpm test:size          # bundle-size tests (`pnpm size` to measure)
pnpm test:install       # tarball install smoke test
```

## Git Workflow

Work in a feature branch and open a pull request against `main`. Keep PRs focused, commit
`pnpm-lock.yaml` with dependency changes, and squash-merge PRs once CI passes.
