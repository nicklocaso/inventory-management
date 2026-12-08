---
name: vue-saas-redesign
description: Redesign a Vue 3 application's UI into a modern SaaS-style interface - replaces a top navigation bar with a dark, collapsible left sidebar, introduces design tokens for consistent spacing, and normalizes styles across views. Use when asked to redesign, modernize, or polish a Vue 3 UI, move navigation to a sidebar, or give an app a professional SaaS look.
---

# Vue 3 SaaS Redesign

This skill restyles an existing Vue 3 application into a modern SaaS layout:

- A **dark, collapsible left sidebar** (240px expanded, 64px icon rail collapsed, icon rail by default between 768px and 1280px, off-canvas drawer on mobile)
- A **sticky topbar** holding page-level controls (filters, language, profile)
- **Design tokens** (CSS custom properties) for spacing, radius, color, type, shadow, and z-index
- **Normalized views**: one spacing rhythm, one card style, one badge style, no per-view overrides of global classes

It is a **visual redesign only**. Behavior, data flow, API calls, routes, and component contracts stay unchanged.

## Reference files

| File | Use it for |
|------|-----------|
| `references/design-tokens.md` | The `:root` token block to paste, and the mapping table for snapping legacy values |
| `references/layout-shell.md` | Reference `useSidebar` composable, `AppSidebar.vue`, and shell CSS to adapt |
| `references/checklist.md` | Visual QA checklist for the verification phase |

Read the reference files before implementing; adapt them to the project rather than pasting blindly.

## Hard rules

1. **Visual changes only.** Do not change logic, props, emits, API calls, store shape, or routes. If a style change seems to require a logic change, stop and ask.
2. **Reuse what exists.** Use the project's i18n function for every new label, its icon approach (inline SVG, icon library, etc.), and its component conventions (Composition API vs Options API, `<script setup>` or not).
3. **No new dependencies** (UI kits, icon packs, CSS frameworks, fonts from CDNs) unless the user agrees.
4. **Respect the project's design system.** If the project documents a palette or rules (e.g. in CLAUDE.md or a style guide), the tokens must use it. Override the defaults in `design-tokens.md` accordingly.
5. **No emojis** in UI. Use SVG icons.
6. **Comment non-obvious logic** you add (e.g. collapse persistence, focus handling, breakpoints that interact with JS).
7. **Accessibility is not optional:** visible focus rings, `aria-current` on the active nav item, `aria-expanded` on toggles, `aria-label` on icon-only buttons, WCAG AA contrast.
8. If the project has a mandated subagent for `.vue` work (e.g. a `vue-expert` agent), delegate `.vue` edits to it, one file per step, and review each result before the next step.

## Workflow

### Phase 1 - Discover (read-only)

Locate and read:

- **App shell**: the component that renders `<router-view>` (usually `src/App.vue` or `src/layouts/*`).
- **Router**: route list and names/labels (`src/router/*`, or `createRouter` in `main.js`/`main.ts`).
- **Global styles**: unscoped `<style>` in the shell, `src/assets/*.css`, `src/styles/*`, or imports in `main.js`.
- **Header-bound components**: anything rendered in the current top bar, and anything with `position: sticky`/`fixed` offsets tied to the header height (search for `top:` with px values, `sticky`, `z-index`).
- **Dropdowns and modals**: positioning strategy, `Teleport` usage, z-index values.
- **i18n**: translation function and where nav labels live; note hard-coded labels.
- **Icons**: library or inline SVG.

Useful searches:

```bash
grep -rn "router-view\|createRouter" src
grep -rn "position: *\(sticky\|fixed\)\|z-index" src
grep -rn "top: *[0-9]\+px" src
```

### Phase 2 - Audit

Produce a short table for the user covering:

- Distinct values in use for gap/padding/margin, border-radius, font-size, colors (flag off-palette hex), z-index
- Views that redefine global classes (e.g. `.card`, `.page-header`, `.badge`) in scoped styles
- Header-coupled offsets that will break when the top bar is removed
- Existing responsive breakpoints (often none)

### Phase 3 - Confirm

Present the audit and the ordered list of files you will touch. Wait for explicit approval before editing.

### Phase 4 - Implement (in this order)

1. **Tokens**: add the `:root` block from `design-tokens.md` to the global stylesheet. Rewrite global classes on top of tokens.
2. **Sidebar state**: create the `useSidebar` composable (collapsed persisted in `localStorage`, session-only auto-rail on compact viewports via `matchMedia`, mobile drawer state). Components bind to `isRail`, not `collapsed`.
3. **Sidebar component**: create `AppSidebar.vue` from `layout-shell.md`, one nav item per route, an SVG icon for each, labels through i18n.
4. **Shell**: replace the top nav in the app shell with the sidebar + topbar + content grid. Move page-level controls (filters, language, profile) into the topbar. Add the mobile breakpoint and hamburger.
5. **Header-coupled components**: remove hard-coded header offsets; make filter bars fit inline in the topbar or as a sticky row under it using `var(--topbar-h)`.
6. **Views**: for each view, CSS only - delete scoped overrides that duplicate global classes, replace hard-coded values with tokens using the mapping table, and snap off-scale values to the nearest token.
7. **Overlays**: align every dropdown and modal with the z-index scale so modals sit above the sidebar and topbar.

After each file: re-read it, check nothing outside the style/template layout changed, and fix issues before moving on.

### Phase 5 - Verify

- Run the project's build (and typecheck/lint if configured). Zero errors.
- With the dev server running, use Playwright (or the project's browser tool) to:
  - Screenshot every route at 1440px, 1024px and 390px wide; compare against baseline screenshots taken before Phase 4.
  - Collapse/expand the sidebar, reload, confirm the state persisted.
  - Open the mobile drawer; close it with the backdrop, Escape, and by navigating.
  - Exercise filters and any locale switcher; confirm data and labels still update.
  - Open each dropdown and modal; confirm stacking order.
  - Check the console for new errors.
- Walk through `references/checklist.md`.

### Phase 6 - Report

Summarize: files changed, tokens introduced, overrides removed, anything intentionally left out of scope, and any pre-existing issues noticed but not fixed.
