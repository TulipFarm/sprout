# @tulipfarm/sprout

Accessible React 19 component library built with [Base UI](https://base-ui.com) and Tailwind CSS 4.

Every component handles busy, blocked, invalid, empty, and loading states, keyboard navigation, and screen reader labels out of the box. Ships with a neutral default theme, tree-shakable per-component subpaths, and AI/agent UI primitives.

[![npm](https://img.shields.io/npm/v/@tulipfarm/sprout?color=188038)](https://www.npmjs.com/package/@tulipfarm/sprout)
[![License: MIT](https://img.shields.io/badge/license-MIT-188038)](https://github.com/TulipFarm/sprout/blob/main/LICENSE)

> Sprõut is pre-1.0. APIs may change between minor versions.

## Install

```sh
pnpm add @tulipfarm/sprout
```

Or with npm / yarn:

```sh
npm install @tulipfarm/sprout
```

### Peer dependencies

| Package       | Version   | Required                                      |
| ------------- | --------- | --------------------------------------------- |
| `react`       | `^19.0.0` | Yes                                           |
| `react-dom`   | `^19.0.0` | Yes                                           |
| `tailwindcss` | `^4.0.0`  | Yes                                           |
| `nuqs`        | `^2.0.0`  | Optional (for `@tulipfarm/sprout/table-nuqs`) |
| `zod`         | `^4.0.0`  | Optional (for `@tulipfarm/sprout/a2ui`)       |

## Tailwind CSS 4 setup

Import Tailwind and Sprõut's stylesheet in your CSS entry:

```css
@import 'tailwindcss';
@import '@tulipfarm/sprout/styles.css';
```

To load only the components you use, import individual stylesheets from `@tulipfarm/sprout/styles/<component>.css` (in the order listed in `styles.css`), followed by `@tulipfarm/sprout/styles/base.css` last.

## Quick usage

Import components from their tree-shakable subpath (`@tulipfarm/sprout/<name>`) or from the root barrel (`@tulipfarm/sprout`):

```tsx
import { Button } from '@tulipfarm/sprout/button';
import { Badge } from '@tulipfarm/sprout/badge';

export function SaveStatus() {
  return (
    <>
      <Badge variant="success">Connected</Badge>
      <Button state={{ kind: 'busy' }} pendingLabel="Saving…">
        Save
      </Button>
    </>
  );
}
```

## Components

Every component is exported from `@tulipfarm/sprout/<name>` (as well as the root `@tulipfarm/sprout` entry):

| Group                   | Components                                                                                                                                                                                                                                                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Actions**             | `button`, `button-group`, `toggle`, `toggle-group`, `toolbar-status`, `kbd`                                                                                                                                                                                                                                                                      |
| **Forms**               | `field`, `form`, `label`, `input`, `input-group`, `input-otp`, `textarea`, `checkbox`, `radio-group`, `switch`, `slider`, `select`, `combobox`, `choice-list`, `calendar`, `search-field`, `rich-text-editor`, `mention-list`, `questionnaire`, `selection-slot`, `reasoning-effort`                                                             |
| **Overlays**            | `dialog`, `alert-dialog`, `sheet`, `popover`, `hover-card`, `tooltip`, `dropdown-menu`, `context-menu`, `menubar`, `command`, `search-dialog`, `toast`                                                                                                                                                                                           |
| **Layout & navigation** | `sidebar`, `navigation-menu`, `breadcrumb`, `pagination`, `tabs`, `view-switcher`, `accordion`, `collapsible`, `page-header`, `page-content`, `settings-list`, `card`, `carousel`, `resizable`, `scroll-area`, `separator`, `aspect-ratio`, `direction`, `canvas`, `board`, `timeline`, `file-explorer`, `record-list`                           |
| **Feedback**            | `alert`, `notice-banner`, `badge`, `progress`, `spinner`, `skeleton`, `state-panel`, `state-sample`, `status`, `task-tree`, `result-notice`, `presence-cursor`                                                                                                                                                                                   |
| **Data display**        | `table`, `table-nuqs`, `chart`, `metric`, `code-block`, `sql-viewer`, `file-viewer`, `schema-diagram`, `avatar`, `agent-avatar`, `monster-avatar`, `brand-icon`, `icons`, `attachment`, `typed-text`, `gradient-banner`, `glass-banner`                                                                                                          |
| **Agents & chat**       | `a2ui`, `a2ui/catalog`, `agent-fanout`, `chat-window`, `chat-input`, `chat-confirmation`, `chat-plan`, `chat-sources`, `message`, `message-actions`, `message-response`, `message-rich-text`, `message-scroller`, `knowledge-base`, `model-selector`, `plan-outline`, `prompt-list`, `result-card`, `review-card`, `tool-activity`, `web-source` |

## Themes & tokens

All styling is driven by `--sprout-*` CSS custom properties (`--sprout-font`, `--sprout-radius-control`, `--sprout-radius-panel`, `--sprout-canvas`, `--sprout-surface`, `--sprout-text`, `--sprout-muted`, `--sprout-border`, `--sprout-primary`, `--sprout-danger`, `--sprout-success`, `--sprout-warning`, `--sprout-info`, and more). Override any token in CSS:

```css
:root {
  --sprout-radius-control: 0.5rem;
}
```

Sprõut includes 16 CSS theme presets under `@tulipfarm/sprout/themes/<name>.css`:
`neutral`, `tulipfarm`, `chatgpt`, `claude`, `cloudflare`, `discord`, `github`, `grok`, `linear`, `notion`, `perplexity`, `raycast`, `spotify`, `stripe`, `supabase`, and `vercel`.

```css
@import '@tulipfarm/sprout/themes/tulipfarm.css';
```

## Documentation

- Live docs & examples: [sprout.tulipfarm.ai](https://sprout.tulipfarm.ai)
- Component reference: [docs/components.md](https://github.com/TulipFarm/sprout/blob/main/docs/components.md)
- Repository & issues: [github.com/TulipFarm/sprout](https://github.com/TulipFarm/sprout)

## License

[MIT](https://github.com/TulipFarm/sprout/blob/main/LICENSE) © TulipFarm

---

## More from TulipFarm

<p align="center">
  <a href="https://tulipfarm.ai">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://tulipfarm.ai/banners/tulipfarm-readme-footer-dark.svg" />
      <img src="https://tulipfarm.ai/banners/tulipfarm-readme-footer.svg" alt="TulipFarm — Build and run business operations with agents" width="100%" />
    </picture>
  </a>
</p>

| Project                                                 | Description                                                                               |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [**TulipFarm**](https://github.com/TulipFarm/tulipfarm) | Open-source workspace for business operations with agents, records, knowledge & workflows |
| [**Huntsman**](https://github.com/TulipFarm/huntsman)   | Self-hosted Go + Lightpanda web scraper with Firecrawl-compatible API & MCP server        |
| [**Keep**](https://github.com/TulipFarm/keep)           | Open-source memory and knowledge server for AI agents, written in Rust                    |
| [**Spawnbox**](https://github.com/TulipFarm/spawnbox)   | Self-hosted microVM sandboxes (Firecracker & gVisor) for AI agents, written in Rust       |
| [**Sprõut**](https://github.com/TulipFarm/sprout)       | Accessible React 19 + Base UI + Tailwind CSS 4 component library                          |
