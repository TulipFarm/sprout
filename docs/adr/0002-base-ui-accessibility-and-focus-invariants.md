# Base UI accessibility, ARIA, and focus invariants

Sprout builds interactive controls on Base UI primitives. Several browser, ARIA, and Base UI behaviors require explicit invariants across components so keyboard navigation, screen readers, and disabled states remain reliable.

## Invariants

- **Single open tooltip and render-prop ARIA merging (`tooltip.tsx`)**: Base UI closes a focus-opened tooltip on blur one task late, after the next trigger has already opened its own. Sprout maintains a page-wide set of open tooltips so opening one immediately closes any others. Because Base UI lets props on a `render` element win over trigger props, `aria-describedby` / id attributes are merged into the render element explicitly.
- **Disabled `<fieldset>` propagation (`internal/fieldset.ts`)**: Base UI roots render as `<span>`, which native `<fieldset disabled>` does not disable. Controls observe enclosing fieldsets and forward an explicit `disabled` prop to Base UI.
- **Pressable link semantics (`internal/pressable.tsx`)**: Base UI assigns `role="button"` to non-native rendered triggers. Navigation controls must preserve real link semantics rather than overriding anchors with button roles.
- **Focusable busy and blocked actions (`button.tsx`)**: Busy and blocked buttons remain focusable (`aria-disabled` instead of native `disabled`) so keyboard and screen-reader users can reach the blocked reason. Absent ARIA keys are omitted when spreading so caller-supplied ARIA attributes are preserved. Callers should pass a `state` object (including `ready`) for the button's lifetime so transitions never remount the `data-slot="button-action"` wrapper.
- **Checkbox-group vs radiogroup required semantics (`field.tsx`)**: ARIA allows `aria-required` on `role="radiogroup"` but not on a checkbox group. Required checkbox groups reference a visually hidden `"Required"` label via `aria-describedby` instead.
- **Textbox suggestion list ARIA (`rich-text-editor.tsx`)**: ARIA forbids `aria-expanded` on `role="textbox"`. Open suggestion lists communicate state through `aria-controls` and `aria-activedescendant`, and chip tooltip text is announced via a live region when the caret enters a chip because screen readers cannot read hover tooltips.
- **Click-opened popups vs hover-close timers (`chat-sources.tsx`)**: Base UI can retain a pending hover-close timer across a reopen. A citation passage opened by click or keyboard must only close on click, Escape, or outside press.
- **Inert toolbar swap (`selection-slot.tsx`)**: Both toolbars share one CSS grid cell so the row height never shifts. The hidden toolbar stays mounted to preserve internal state but is marked `inert`, and focus transfers safely between the active and hidden toolbars.

## Consequences

- Component refactors must preserve these behaviors and keep their corresponding unit/browser tests green.
- When upstream Base UI or browser behavior changes, update the affected invariant here alongside the code.
