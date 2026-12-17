# ADR 0003: Legacy-derived CSS Modules + tokens, native `<dialog>` for modals

**Status:** Accepted (2026-12-17)
**Deciders:** lifecycle run (automatic mode; owner may supersede)

## Context

The legacy page (`legacy/index.html`) defines the storefront's visual language:
dark `#333` header, coral `#ff6b6b` cart/checkout accents, green `#4CAF50`
add-to-cart buttons, white cards on `#f5f5f5`, and a right slide-in cart sidebar.
Its implementation, however, uses `float: right`, a fixed 1200px container,
deeply nested selectors in one inline `<style>` block, `alert()` for checkout,
and no dialogs or feedback. The owner directed that the UI follow the legacy
page rather than a newly authored design mockup.

## Decision

- Keep the legacy visual language as the design source. Convert the legacy
  inline CSS into **CSS Modules per component** plus two global sheets:
  `src/styles/tokens.css` (design tokens as CSS custom properties) and
  `src/styles/base.css` (reset, typography, reduced-motion rules). No CSS-in-JS
  runtime and no component library.
- Legacy color values are kept exactly where they pass WCAG AA (`#333`
  header/ink, `#f5f5f5` background, `#ddd`/`#eee` borders and tiles, `#ff6b6b`
  as decorative accent). Accent hues used behind white text or as normal-size
  text are darkened minimally within the same hue family (`#c92a2a` primary,
  `#2e7d32` success, `#595959` secondary text).
- Modal surfaces (cart drawer, remove confirm, checkout confirm) use the native
  `<dialog>` element with `showModal()` / `close()`, giving focus trapping,
  Escape handling, inert background, and focus restoration without custom trap
  code or a dialog dependency.
- Layout uses CSS Grid (4 columns desktop, 2 columns ≤ 768px — the legacy media
  query rule — and 1 column ≤ 360px) and flexbox; no floats and no fixed page
  width.

## Consequences

- The page looks and reads like the legacy storefront while fixing its
  responsive, accessibility, and feedback defects.
- Modals inherit correct keyboard/screen-reader behavior from the platform;
  jsdom lacks `showModal`/`close`, so the test setup shims them on
  `HTMLDialogElement.prototype`.
- Class names are local by default; tokens remain the only place raw colors
  appear.
- If a dedicated design file is introduced later, the tokens can be exported
  into it without changing component markup.
