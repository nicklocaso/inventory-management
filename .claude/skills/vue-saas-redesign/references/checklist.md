# Visual QA Checklist

Run through this after implementation, with screenshots at 1440px, 1024px and 390px for every route.

## Layout
- [ ] Sidebar fixed on the left; content never sits underneath it (expanded and collapsed)
- [ ] At 1024px the sidebar starts as the icon rail; expanding it there does not change the stored desktop preference
- [ ] Open the mobile drawer, then widen past 768px: no overlay remains and the drawer is closed
- [ ] With the mobile drawer closed, Tab never lands on off-screen sidebar links
- [ ] Collapsed rail shows icons only, centered, with tooltips; brand shows monogram
- [ ] Collapse state survives a reload
- [ ] Topbar is sticky and does not overlap page content when scrolling
- [ ] No horizontal scrollbar at 390px; tables scroll inside their container instead
- [ ] Mobile: hamburger opens drawer; backdrop click, Escape, and navigation close it

## Spacing and rhythm
- [ ] All gaps, paddings, margins come from `--space-*` tokens (search the diff for stray px/rem)
- [ ] Page header -> stat cards -> content cards use the same vertical rhythm on every view
- [ ] Card padding identical across views; no view redefines `.card`, `.page-header`, `.badge`
- [ ] Radii limited to `--radius-sm/md/lg/full`

## Color and type
- [ ] No off-palette hex values left in views (chart series use `--chart-*` tokens)
- [ ] Text contrast WCAG AA (4.5:1 body, 3:1 large text and UI glyphs), including sidebar text on dark
- [ ] One type scale; headings and labels consistent across views
- [ ] No emojis

## Interaction and accessibility
- [ ] Visible `:focus-visible` ring on links, buttons, selects, sidebar items
- [ ] Hover and active states on nav items, buttons, table rows
- [ ] Active nav item marked visually and with `aria-current="page"`
- [ ] Toggle buttons have `aria-expanded`; icon-only buttons have `aria-label`
- [ ] Keyboard: Tab order goes sidebar -> topbar -> content

## Stacking
- [ ] Dropdowns (language, profile, filters) open above page content and the topbar
- [ ] Modals and their overlays cover both sidebar and topbar
- [ ] Mobile drawer and backdrop sit above the topbar, below modals

## States
- [ ] Loading, empty, and error states use the shared classes and look consistent
- [ ] Locale switch updates sidebar labels and keeps layout intact (longer strings, CJK)

## Regression
- [ ] Build (and typecheck/lint if configured) passes with zero errors
- [ ] Filters still reload data on every view
- [ ] No new console errors compared to the baseline
