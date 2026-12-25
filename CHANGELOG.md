# Changelog

## [0.21.0](https://github.com/TulipFarm/sprout/compare/v0.20.7...v0.21.0) (2026-12-25)

### Features

* **chat-input:** rebuild the composer around commands, files and mentions ([#129](https://github.com/TulipFarm/sprout/issues/129)) ([dbd4374](https://github.com/TulipFarm/sprout/commit/dbd4374474e5635b9b990f3d6ae1941a52e2d9e9))

## [0.20.7](https://github.com/TulipFarm/sprout/compare/v0.20.6...v0.20.7) (2026-12-22)

### Bug Fixes

* **schema-diagram:** pan when a drag starts on a table card ([#128](https://github.com/TulipFarm/sprout/issues/128)) ([8b49720](https://github.com/TulipFarm/sprout/commit/8b497206755af41aba3027c72cdd98d23caaceb7))

## [0.20.6](https://github.com/TulipFarm/sprout/compare/v0.20.5...v0.20.6) (2026-12-22)

## [0.20.5](https://github.com/TulipFarm/sprout/compare/v0.20.4...v0.20.5) (2026-12-16)

### Bug Fixes

* **monster-avatar:** keep SVG layers full-size inside buttons and controls ([#123](https://github.com/TulipFarm/sprout/issues/123)) ([b9259ad](https://github.com/TulipFarm/sprout/commit/b9259adb891d4818eef52d946fad477b2086aeba))

## [0.20.4](https://github.com/TulipFarm/sprout/compare/v0.20.3...v0.20.4) (2026-12-16)

### Features

* **monster-avatar:** add portrait variant for small sizes ([#122](https://github.com/TulipFarm/sprout/issues/122)) ([016c11a](https://github.com/TulipFarm/sprout/commit/016c11ab44f44fc45fdbcd6279a101ce38181d81))

## [0.20.3](https://github.com/TulipFarm/sprout/compare/v0.20.2...v0.20.3) (2026-12-16)

### ⚠ BREAKING CHANGES

* remove AgentAvatar component ([#119](https://github.com/TulipFarm/sprout/issues/119))

### Code Refactoring

* remove AgentAvatar component ([#119](https://github.com/TulipFarm/sprout/issues/119)) ([249da37](https://github.com/TulipFarm/sprout/commit/249da3723512064a2456b1a868805e15a73eb616))

## [0.20.2](https://github.com/TulipFarm/sprout/compare/v0.20.1...v0.20.2) (2026-12-13)

### Bug Fixes

* **select:** improve dropdown sizing, item separation, and default alignment ([#118](https://github.com/TulipFarm/sprout/issues/118)) ([d8d848f](https://github.com/TulipFarm/sprout/commit/d8d848f8b9c4ca9bfd456a8aebfde09abcb62475))

## [0.20.1](https://github.com/TulipFarm/sprout/compare/v0.20.0...v0.20.1) (2026-12-11)

### Features

* **share:** add sharing primitives (@tulipfarm/sprout/share) ([#116](https://github.com/TulipFarm/sprout/issues/116)) ([535c0db](https://github.com/TulipFarm/sprout/commit/535c0db9d082b5a1ddb589fc4a88eac05a12ec18))

### Bug Fixes

* **choice-list:** keep wrapped compact rows at full height ([#105](https://github.com/TulipFarm/sprout/issues/105)) ([cef290f](https://github.com/TulipFarm/sprout/commit/cef290f7195fa7e57d04d50941e3b6a4ee35e4f9))

## [0.20.0](https://github.com/TulipFarm/sprout/compare/v0.19.2...v0.20.0) (2026-11-25)

### Features

* **registry:** install Sprout components with the shadcn CLI ([#101](https://github.com/TulipFarm/sprout/issues/101)) ([bd40c57](https://github.com/TulipFarm/sprout/commit/bd40c5700047a4cd62803fea4ff13aea96add70a))

### Bug Fixes

* **themes:** match the fallback font to Inter so text doesn't shift when it loads ([#99](https://github.com/TulipFarm/sprout/issues/99)) ([db8b3a6](https://github.com/TulipFarm/sprout/commit/db8b3a693177e98fd583d439a5b0b7a65fa39d97))

### Performance Improvements

* **state-panel:** split samples into one module per sample ([#100](https://github.com/TulipFarm/sprout/issues/100)) ([44f68d7](https://github.com/TulipFarm/sprout/commit/44f68d7af0cb92c9c8d38cd50570f2f8f4ffcb5d))

## [0.19.2](https://github.com/TulipFarm/sprout/compare/v0.19.1...v0.19.2) (2026-11-22)

### Features

* **styles:** export per-component styles and base.css ([#98](https://github.com/TulipFarm/sprout/issues/98)) ([8722b5d](https://github.com/TulipFarm/sprout/commit/8722b5d620ddea6a21a89619a5f0f889d37d3825))

## [0.19.1](https://github.com/TulipFarm/sprout/compare/v0.19.0...v0.19.1) (2026-11-22)

### Bug Fixes

* **icons:** give each icon its own module so pages load only the icons they use ([#97](https://github.com/TulipFarm/sprout/issues/97)) ([9346f1a](https://github.com/TulipFarm/sprout/commit/9346f1a5501d5499a470800731197eac83e6d4bb))

## [0.19.0](https://github.com/TulipFarm/sprout/compare/v0.18.1...v0.19.0) (2026-11-21)

### Features

* **icons:** switch to Hugeicons and add a shared icons module ([#93](https://github.com/TulipFarm/sprout/issues/93)) ([e7e2e4f](https://github.com/TulipFarm/sprout/commit/e7e2e4fbd462fd94ee4635647de0588474d75e8e))

## [0.18.1](https://github.com/TulipFarm/sprout/compare/v0.18.0...v0.18.1) (2026-11-21)

### Features

* **board:** add move rules, drop text, rename switch and column icons ([#94](https://github.com/TulipFarm/sprout/issues/94)) ([a82fb00](https://github.com/TulipFarm/sprout/commit/a82fb00557475cdfc0a1f19237484700a9a2b295))
* **tool-activity:** show the thinking orb while work runs ([#92](https://github.com/TulipFarm/sprout/issues/92)) ([3754719](https://github.com/TulipFarm/sprout/commit/3754719736f7a385e4ec9816a6ba688e14429045))

## [0.18.0](https://github.com/TulipFarm/sprout/compare/v0.17.3...v0.18.0) (2026-11-15)

### Features

* add pill buttons, 40px brand tiles and compact notice banners ([#90](https://github.com/TulipFarm/sprout/issues/90)) ([065d3c1](https://github.com/TulipFarm/sprout/commit/065d3c1b9e2d1ef76e066366f872dc4f63de676d))

### Bug Fixes

* **rich-text-editor:** keep keyword chips out of URLs, names, links, and the word being typed ([#75](https://github.com/TulipFarm/sprout/issues/75)) ([7a9d31b](https://github.com/TulipFarm/sprout/commit/7a9d31b0f8c1c78fef74da31d4d4e4e96be8c8b1))
* **sidebar:** center the section action and refresh sidebar tests and baselines ([#84](https://github.com/TulipFarm/sprout/issues/84)) ([fb3fa72](https://github.com/TulipFarm/sprout/commit/fb3fa72f6b54fc5dad9672a8a5034c877a56b9d5))

## [0.17.3](https://github.com/TulipFarm/sprout/compare/v0.17.2...v0.17.3) (2026-11-15)

### Features

* **sidebar:** tighter spacing, 14px text, 34px rows; align search palette ([#83](https://github.com/TulipFarm/sprout/issues/83)) ([f30143c](https://github.com/TulipFarm/sprout/commit/f30143cf50c1181d57b6d9485e171303d1af89ad))

## [0.17.2](https://github.com/TulipFarm/sprout/compare/v0.17.1...v0.17.2) (2026-11-14)

### Bug Fixes

* **model-selector:** show only metric columns that have values ([#80](https://github.com/TulipFarm/sprout/issues/80)) ([b95df78](https://github.com/TulipFarm/sprout/commit/b95df786a20c5ac3b5aa26aca37b60422d6e502f))

## [0.17.1](https://github.com/TulipFarm/sprout/compare/v0.16.0...v0.17.1) (2026-11-12)

### ⚠ BREAKING CHANGES

* **a2ui:** move to A2UI 1.0 with forms, functions and catalog mixing ([#79](https://github.com/TulipFarm/sprout/issues/79))

### Features

* **a2ui:** move to A2UI 1.0 with forms, functions and catalog mixing ([#79](https://github.com/TulipFarm/sprout/issues/79)) ([6f3f490](https://github.com/TulipFarm/sprout/commit/6f3f490a7486ffaaab09136be50181e30c6130ff)), references [#31](https://github.com/TulipFarm/sprout/issues/31)
* **monster-avatar:** bolder, flatter artwork ([#78](https://github.com/TulipFarm/sprout/issues/78)) ([2cae09e](https://github.com/TulipFarm/sprout/commit/2cae09ee193c80a5e88a492b79cd1122709d0753))

## [0.17.0](https://github.com/TulipFarm/sprout/compare/v0.16.0...v0.17.0) (2026-11-12)

### ⚠ BREAKING CHANGES

* **a2ui:** A2UI Surface speaks A2UI 1.0 only. Messages must use `version: "1.0"`; 0.9 messages are refused.
* **a2ui:** data bindings are `{ "@path": "/x" }` and function calls `{ "@call": "name", args }`. Other keys starting with `@` are refused unless escaped as `@@`.
* **a2ui:** the catalog is now `sprout/basic@2`; `sprout/basic@1` and the `Image` component are gone. Component names, prop names, function names and component IDs must be identifiers without hyphens.
* **a2ui:** `defineCatalog` no longer takes `extends`. Pass several catalogs instead and pick one per component with `@catalogId`.
* **a2ui:** `checkSurface(messages, { catalog })` is now `checkSurface(messages, { catalogs })`, and errors carry A2UI 1.0 codes.
* **a2ui:** `A2uiSurface` replaces `onAction` with `onMessage`, which receives A2UI `action`, `callAgentFunction`, `rendererFunctionResponse` and `error` messages, plus `{ type: "expand" }` from "Show all".

### Features

* **a2ui:** form fields: TextField, CheckBox, ChoicePicker, Slider and DateTimeInput, with `@checks` messages and `readOnly`
* **a2ui:** catalog functions with `allowedCallers`, routed to the agent when the browser has no implementation, and answered when the agent calls them
* **a2ui:** standard functions for formatting, logic and checks, including `formatString`, `formatNumber`, `formatCurrency`, `formatDate`, `pluralize` and `openUrl`
* **a2ui:** `@accessibility` labels, descriptions, live regions and hiding; `allowedParents` and `allowedChildren` composition rules
* **a2ui:** `surfaceSchema` and `rendererMessageSchema` for both directions of the protocol
* **monster-avatar:** bolder, flatter artwork ([#78](https://github.com/TulipFarm/sprout/issues/78)) ([2cae09e](https://github.com/TulipFarm/sprout/commit/2cae09ee193c80a5e88a492b79cd1122709d0753))

## [0.16.0](https://github.com/TulipFarm/sprout/compare/v0.15.4...v0.16.0) (2026-11-11)

### Features

* **monster-avatar:** animated monster avatars mixed from parts ([#77](https://github.com/TulipFarm/sprout/issues/77)) ([d53998d](https://github.com/TulipFarm/sprout/commit/d53998d8820a5dbe1debb35da6392384726ab22d))

## [0.15.4](https://github.com/TulipFarm/sprout/compare/v0.15.3...v0.15.4) (2026-11-06)

### Features

* **rich-text-editor:** minRows lets a reply box start at one line ([#74](https://github.com/TulipFarm/sprout/issues/74)) ([cff34c4](https://github.com/TulipFarm/sprout/commit/cff34c4b0c9386d116aba0704c917c8b62053160))

## [0.15.3](https://github.com/TulipFarm/sprout/compare/v0.15.2...v0.15.3) (2026-11-05)

### Bug Fixes

* **schema-diagram:** refit when controlled nodes are measured ([#73](https://github.com/TulipFarm/sprout/issues/73)) ([a2ff1f0](https://github.com/TulipFarm/sprout/commit/a2ff1f0d484af1170b3bec14d13781199a48dce8))

## [0.15.2](https://github.com/TulipFarm/sprout/compare/v0.15.1...v0.15.2) (2026-11-05)

### Bug Fixes

* **combobox:** wrap the chips input to a new row when typed text does not fit ([#72](https://github.com/TulipFarm/sprout/issues/72)) ([11de3b9](https://github.com/TulipFarm/sprout/commit/11de3b9f719651ea3591cdc1282a781f768072b7))

## [0.15.1](https://github.com/TulipFarm/sprout/compare/v0.15.0...v0.15.1) (2026-11-05)

### Features

* **message-rich-text:** render custom inline nodes and open stats away from the edge ([#71](https://github.com/TulipFarm/sprout/issues/71)) ([60c14bf](https://github.com/TulipFarm/sprout/commit/60c14bfad323b23e861c75f7fa6e0fc29e2d5011))

### Bug Fixes

* **model-selector:** stop an open list from growing the page ([#70](https://github.com/TulipFarm/sprout/issues/70)) ([a3bbf22](https://github.com/TulipFarm/sprout/commit/a3bbf22c378f59b882a5cf009ad1f98c2075b824))

## [0.15.0](https://github.com/TulipFarm/sprout/compare/v0.14.0...v0.15.0) (2026-11-04)

### Features

* chat experience overhaul with a full-page chat demo ([#69](https://github.com/TulipFarm/sprout/issues/69)) ([bbdfd15](https://github.com/TulipFarm/sprout/commit/bbdfd1576ed4d05c9497469af2e141bc6c4f74dd))

## [0.14.0](https://github.com/TulipFarm/sprout/compare/v0.13.0...v0.14.0) (2026-10-30)

### ⚠ BREAKING CHANGES

* **table:** render every table in the grid style ([#67](https://github.com/TulipFarm/sprout/issues/67))

### Features

* **table:** render every table in the grid style ([#67](https://github.com/TulipFarm/sprout/issues/67)) ([d7c4bf8](https://github.com/TulipFarm/sprout/commit/d7c4bf8a0b3a89983697174e509e6ca3df58acb5))

### Bug Fixes

* **avatar:** ring entity avatars and keep group counts opaque ([#66](https://github.com/TulipFarm/sprout/issues/66)) ([c9c0d45](https://github.com/TulipFarm/sprout/commit/c9c0d4509d62a53c37f2c4bebf21bc60a6308b11))

## [0.13.0](https://github.com/TulipFarm/sprout/compare/v0.12.0...v0.13.0) (2026-10-29)

### Features

* **a2ui:** make canvas reports scannable ([#65](https://github.com/TulipFarm/sprout/issues/65)) ([d93dc1d](https://github.com/TulipFarm/sprout/commit/d93dc1d7d3c055aac2e528ebf1c450aab460eef5))

### Bug Fixes

* **canvas:** label the toggle Show canvas and Hide canvas ([#64](https://github.com/TulipFarm/sprout/issues/64)) ([43bdd23](https://github.com/TulipFarm/sprout/commit/43bdd238dd6e3b04565fb49db1fb77d15afa6029))

## [0.12.0](https://github.com/TulipFarm/sprout/compare/v0.11.1...v0.12.0) (2026-10-28)

### Features

* **a2ui:** add an A2UI catalog, surface renderer and Metric component ([#62](https://github.com/TulipFarm/sprout/issues/62)) ([3cad1d6](https://github.com/TulipFarm/sprout/commit/3cad1d65240885e8f47f024b3d08579e15cc4b91))

## [0.11.1](https://github.com/TulipFarm/sprout/compare/v0.11.0...v0.11.1) (2026-10-28)

### Features

* **plan-outline:** add accessible resource type icons ([#61](https://github.com/TulipFarm/sprout/issues/61)) ([ceed896](https://github.com/TulipFarm/sprout/commit/ceed896ecccbeceb9b69988168a0b14cf0970475))

## [0.11.0](https://github.com/TulipFarm/sprout/compare/v0.10.0...v0.11.0) (2026-10-27)

### Features

* **agent-fanout:** keep wide fan-outs as a tree by narrowing cards ([#56](https://github.com/TulipFarm/sprout/issues/56)) ([32f9f37](https://github.com/TulipFarm/sprout/commit/32f9f3796c60fe4539e4561493d67a394c9ab350))
* **knowledge-base:** add KnowledgeBase, a panel showing which sources feed a knowledge base ([#57](https://github.com/TulipFarm/sprout/issues/57)) ([ad9e16e](https://github.com/TulipFarm/sprout/commit/ad9e16e349bb4759527b8efcf53619bdce2f55a8))

## [0.10.0](https://github.com/TulipFarm/sprout/compare/v0.9.0...v0.10.0) (2026-10-25)

### Features

* **chat-window:** add ChatWindow, a floating chat shell with window, drawer, and full-page layouts ([#48](https://github.com/TulipFarm/sprout/issues/48)) ([99cb79b](https://github.com/TulipFarm/sprout/commit/99cb79b5cf20aafbdd292c451267b77621c0124a))

### Bug Fixes

* **theme:** keep tulipfarm input edges at 1.5:1 contrast ([#47](https://github.com/TulipFarm/sprout/issues/47)) ([c3ca329](https://github.com/TulipFarm/sprout/commit/c3ca3294b9c73ed62e2506bde1eda0977bd0e1ab))

## [0.9.0](https://github.com/TulipFarm/sprout/compare/v0.8.0...v0.9.0) (2026-10-24)

### Features

* **tool-activity:** status marks, icon row actions, and quieter web sources ([#46](https://github.com/TulipFarm/sprout/issues/46)) ([40a5a83](https://github.com/TulipFarm/sprout/commit/40a5a83e59ced6e1fb3e073d1c58cec195a7b412))
* **web-source:** add WebSource, a favicon and title chip for web pages ([#45](https://github.com/TulipFarm/sprout/issues/45)) ([6369076](https://github.com/TulipFarm/sprout/commit/636907658519a14e362e01a1306ba20c86300f31))

## [0.8.0](https://github.com/TulipFarm/sprout/compare/v0.7.0...v0.8.0) (2026-10-23)

### Features

* **theme:** give tulipfarm Linear-style depth ([#44](https://github.com/TulipFarm/sprout/issues/44)) ([4826a33](https://github.com/TulipFarm/sprout/commit/4826a337ee6d0f4572c819bf78c58e8d4d2328d0))

### Bug Fixes

* **command:** reorder items whose score is unchanged when search starts ([#43](https://github.com/TulipFarm/sprout/issues/43)) ([7a71e18](https://github.com/TulipFarm/sprout/commit/7a71e1807f0508c0b4c93a58ec4fda662c2ba981))

## [0.7.0](https://github.com/TulipFarm/sprout/compare/v0.6.0...v0.7.0) (2026-10-22)

### Features

* **model-selector:** searchable ModelSelector with speed, quality, and cost meters ([#37](https://github.com/TulipFarm/sprout/issues/37)) ([a6524a5](https://github.com/TulipFarm/sprout/commit/a6524a54f04327c33c6ee036c48ce88ef4f5c310)), references [#38](https://github.com/TulipFarm/sprout/issues/38)
* **rich-text-editor:** integration keyword chips with icons, account tooltips, and a switch menu ([#42](https://github.com/TulipFarm/sprout/issues/42)) ([5dbd29c](https://github.com/TulipFarm/sprout/commit/5dbd29c728b3afded6b18ba32b3091300a2c7746))
* **status:** add Status, a small round mark for task and step states ([#39](https://github.com/TulipFarm/sprout/issues/39)) ([8e07993](https://github.com/TulipFarm/sprout/commit/8e0799304ca0d124b4cf272db054be24b8ac83a1))
* **task-tree:** add Task Tree, a live tree of tasks with a Status on each ([#41](https://github.com/TulipFarm/sprout/issues/41)) ([1f07861](https://github.com/TulipFarm/sprout/commit/1f07861855126522adaaeae0f8cd16b81636b899))

## [0.6.0](https://github.com/TulipFarm/sprout/compare/v0.5.0...v0.6.0) (2026-10-22)

### ⚠ BREAKING CHANGES

* **agent-fanout:** AgentFanout takes one root `agent` with nested `agents`
  instead of `task`, `agents`, `state`, `elapsed`, and `onStop`. Agent
  `status` is queued, running, needs-you, done, failed, or stopped
  (`working` is now `running`). `color`, `result`, `duration`, `label`,
  and `defaultOpen` are removed. The component no longer uses React Flow.

### Features

* **agent-fanout:** rebuild AgentFanout as an animated tree of agent cards ([204aff6](https://github.com/TulipFarm/sprout/commit/204aff6895dbf45344061701d743340891573104))
* TulipFarm theme source of truth, OKLCH colours and component polish ([#38](https://github.com/TulipFarm/sprout/issues/38)) ([e1894eb](https://github.com/TulipFarm/sprout/commit/e1894eb5d788857ad977f05e550c428722b61506))

## [0.5.0](https://github.com/TulipFarm/sprout/compare/v0.4.0...v0.5.0) (2026-10-21)

### ⚠ BREAKING CHANGES

* **agent-avatar:** AgentAvatar and agentAvatarSrc moved from
  @tulipfarm/sprout/avatar to @tulipfarm/sprout/agent-avatar.
  agentAvatarSrc no longer takes a baseUrl and returns a data URI. New
* size names are now sm / md / lg.
  - default -> md and compact -> sm on every sized component.
  - Button: xs and the special sizes are removed. Icon sizes stay.
  - Attachment: default/sm/xs -> lg/md/sm.
  - Avatar, EntityAvatar, AgentAvatar: xs and xl are removed.
  - GradientBanner: xl is removed. ScrollArea: auto is removed; leave size
    unset to follow content.
  - StateSample columns: wide/narrow -> lg/sm.
  - Select: the calendar size is removed.

### Features

* **agent-avatar:** bundle agent avatar artwork into sprout ([c7a2955](https://github.com/TulipFarm/sprout/commit/c7a2955eff265e971e0f1752175ce8ec7f815544))
* share control height, add ghost-destructive, unify sizes to sm/md/lg ([76f3664](https://github.com/TulipFarm/sprout/commit/76f36648c69bcee56f8fbf209e82bbe9d9135a1b))

## [0.4.0](https://github.com/TulipFarm/sprout/compare/v0.3.1...v0.4.0) (2026-10-21)

### Features

* **board:** add Board (Kanban) component ([#26](https://github.com/TulipFarm/sprout/issues/26)) ([f30114c](https://github.com/TulipFarm/sprout/commit/f30114cae466b698a02f2162916d433b2a9d36d9))
* **board:** add per-column states, Show all and read-only fixes ([54f616d](https://github.com/TulipFarm/sprout/commit/54f616da7a6df13f51e5f23bdf5b0fe014d51ba5))
* **chart:** add business charts ([#27](https://github.com/TulipFarm/sprout/issues/27)) ([a198de3](https://github.com/TulipFarm/sprout/commit/a198de3364f63339e87730c75d43d1f7c8a04aa4))
* **record-list:** add RecordList for the List view ([1723745](https://github.com/TulipFarm/sprout/commit/1723745b0fd3e4e164e2718701e14c809ba3d790))
* **result-notice:** add ResultNotice for capped result sets ([73ea90f](https://github.com/TulipFarm/sprout/commit/73ea90f3a1011ebad48a9d7fa79cc35cd2ec69c0))
* **theme:** add a vibrant ten-hue palette for charts and agent colors ([#25](https://github.com/TulipFarm/sprout/issues/25)) ([e096670](https://github.com/TulipFarm/sprout/commit/e09667030eb2baa15f95fdb9165985c8e870115f))
* **timeline:** add windowed record timeline entry ([78b7a72](https://github.com/TulipFarm/sprout/commit/78b7a72041c00dba43fc2e242cd226c901f0e5d8))
* **view-switcher:** add ViewSwitcher for a table's open views ([feafb8b](https://github.com/TulipFarm/sprout/commit/feafb8bdfee914f56942f4eacd7e3b5811440680))

## [0.3.1](https://github.com/TulipFarm/sprout/compare/v0.2.0...v0.3.1) (2026-10-19)

### Features

* **agent-fanout:** add AgentFanout for a parent agent calling subagents ([9bd0cb6](https://github.com/TulipFarm/sprout/commit/9bd0cb619f2b78670b9d2a70039a6a75c91372eb))
* **chat-confirmation:** add approveLabel for the approve button ([#23](https://github.com/TulipFarm/sprout/issues/23)) ([4d9a2e6](https://github.com/TulipFarm/sprout/commit/4d9a2e6e243bcbbdea262c91b6a3e43303b5884f))
* **presence-cursor:** add PresenceCursor with name tag or avatar ([d265c1f](https://github.com/TulipFarm/sprout/commit/d265c1f03bdc4055fc9ac9525edc7b982682a2f4))
* **result-card:** let apps without a brand pass an icon ([#24](https://github.com/TulipFarm/sprout/issues/24)) ([32fef6e](https://github.com/TulipFarm/sprout/commit/32fef6e60759aca91777718a84c3aa6fb9736a20))
* **sql-viewer:** add SqlViewer for TulipFarm tables and joins ([9182720](https://github.com/TulipFarm/sprout/commit/9182720f9fa05c8393172cc8943209a396c9040d))

### Bug Fixes

* **brand-icon:** keep stacked tiles as tooltip triggers ([ee8bcc7](https://github.com/TulipFarm/sprout/commit/ee8bcc78aaf8fe75b0691b5f083dadfd6423d41e))
* **brand-icon:** keep the brand-tile slot on stacked tiles ([f4c82db](https://github.com/TulipFarm/sprout/commit/f4c82db4891b89df9b3f36c73577c59acbf1d548))
* **chat-sources:** keep a pressed citation open past a stale hover close ([b945aad](https://github.com/TulipFarm/sprout/commit/b945aad66be49b73b43392d8bcbc79466e52b45f))
* **docs:** name the search button when its label is hidden ([0fbed34](https://github.com/TulipFarm/sprout/commit/0fbed346bed4da70d75971531d1edda2840fe050))
* **message:** show the danger focus ring on destructive bubbles ([c446909](https://github.com/TulipFarm/sprout/commit/c4469097e712bd0fc3ec085a24f4375bb7c953dc))
* **release:** format CHANGELOG with Prettier during release ([b8742e5](https://github.com/TulipFarm/sprout/commit/b8742e504c811c23a5cf1140801b1382ef1045e6))
* **size:** measure relative to the package so chunk hashes match across checkouts ([5762c3b](https://github.com/TulipFarm/sprout/commit/5762c3bcb1ef69fa678e42c6e342a7a4f2ea47a7))
* **themes:** lift TulipFarm primary subtle to pass AA contrast ([49cf18a](https://github.com/TulipFarm/sprout/commit/49cf18a1b80f4775e72b3406191879e99a83ded8))

## [0.3.0](https://github.com/TulipFarm/sprout/compare/v0.2.0...v0.3.0) (2026-10-19)

### Features

* **agent-fanout:** add AgentFanout for a parent agent calling subagents ([9bd0cb6](https://github.com/TulipFarm/sprout/commit/9bd0cb619f2b78670b9d2a70039a6a75c91372eb))
* **presence-cursor:** add PresenceCursor with name tag or avatar ([d265c1f](https://github.com/TulipFarm/sprout/commit/d265c1f03bdc4055fc9ac9525edc7b982682a2f4))
* **sql-viewer:** add SqlViewer for TulipFarm tables and joins ([9182720](https://github.com/TulipFarm/sprout/commit/9182720f9fa05c8393172cc8943209a396c9040d))

### Bug Fixes

* **brand-icon:** keep stacked tiles as tooltip triggers ([ee8bcc7](https://github.com/TulipFarm/sprout/commit/ee8bcc78aaf8fe75b0691b5f083dadfd6423d41e))
* **brand-icon:** keep the brand-tile slot on stacked tiles ([f4c82db](https://github.com/TulipFarm/sprout/commit/f4c82db4891b89df9b3f36c73577c59acbf1d548))
* **chat-sources:** keep a pressed citation open past a stale hover close ([b945aad](https://github.com/TulipFarm/sprout/commit/b945aad66be49b73b43392d8bcbc79466e52b45f))
* **docs:** name the search button when its label is hidden ([0fbed34](https://github.com/TulipFarm/sprout/commit/0fbed346bed4da70d75971531d1edda2840fe050))
* **message:** show the danger focus ring on destructive bubbles ([c446909](https://github.com/TulipFarm/sprout/commit/c4469097e712bd0fc3ec085a24f4375bb7c953dc))
* **release:** format CHANGELOG with Prettier during release ([b8742e5](https://github.com/TulipFarm/sprout/commit/b8742e504c811c23a5cf1140801b1382ef1045e6))
* **size:** measure relative to the package so chunk hashes match across checkouts ([5762c3b](https://github.com/TulipFarm/sprout/commit/5762c3bcb1ef69fa678e42c6e342a7a4f2ea47a7))
* **themes:** lift TulipFarm primary subtle to pass AA contrast ([49cf18a](https://github.com/TulipFarm/sprout/commit/49cf18a1b80f4775e72b3406191879e99a83ded8))

## [0.2.0](https://github.com/TulipFarm/sprout/compare/v0.1.0...v0.2.0) (2026-10-19)

### Features

- **chat-input:** add ChatInput and reuse library parts across components ([03e2a58](https://github.com/TulipFarm/sprout/commit/03e2a585313f1674a81025b20849f450e58d8e6a)), references [#files](https://github.com/TulipFarm/sprout/issues/files)
- **file-explorer:** add read-only File Explorer with tree, tabs, syntax colors, and search ([e248d75](https://github.com/TulipFarm/sprout/commit/e248d75b966ecb824adbbc253ae59cd3f566c88d))
- **file-viewer:** redesign the full-screen header and add actions, menu, and panel slots ([22d9591](https://github.com/TulipFarm/sprout/commit/22d95913cab194c7586cc607ea32df948e40a24e))

### Bug Fixes

- **themes:** match TulipFarm theme to TulipFarm Cloud ([253ccea](https://github.com/TulipFarm/sprout/commit/253ccea48827e50caee69c361a84a749469ec852)), references [#75ce8e](https://github.com/TulipFarm/sprout/issues/75ce8e)

## 0.1.0 (2026-10-18)

### Bug Fixes

- **release:** drop postpack README removal that breaks pnpm pack ([91c38d7](https://github.com/TulipFarm/sprout/commit/91c38d79e7810298a824d7b4ac62c57526ff63b7))
