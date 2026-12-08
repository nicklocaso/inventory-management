# Layout Shell Reference

Adapt these to the project: its i18n function, its API style (`<script setup>` vs `setup()`), its route list, and its existing topbar controls.

## 1. `useSidebar` composable

Module-level refs so the shell, the sidebar, and the topbar hamburger share one state.

Three viewport bands:

| Width | Sidebar |
|---|---|
| >= 1280px | Full sidebar or rail, following the persisted user preference |
| > 768px and < 1280px | Icons-only rail by default; the toggle expands it for the session only |
| <= 768px | Off-canvas drawer opened from the topbar hamburger |

Components bind to `isRail` (what to render), never to `collapsed` (the stored desktop preference).

```js
// src/composables/useSidebar.js
import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'sidebar-collapsed'

// Must stay in sync with the 768px mobile breakpoint in the CSS: below it the
// sidebar is a drawer, so the rail does not apply.
// Range syntax (strict `<`) leaves no gap at fractional widths (e.g. 768.5px under
// browser zoom), which `min-width: 769px` would.
const COMPACT_QUERY = '(768px < width < 1280px)'
// Same breakpoint as the CSS drawer mode.
const MOBILE_QUERY = '(max-width: 768px)'

// Collapsed state is persisted so the user's choice survives reloads.
// Read defensively: localStorage can throw in private mode or be unavailable during SSR.
const readInitial = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

// Desktop preference (>= 1280px), persisted.
const collapsed = ref(readInitial())
// Mobile drawer is intentionally not persisted: it should always start closed.
const mobileOpen = ref(false)

// Compact viewports default to the rail. Expanding there is session-only so it
// never overwrites the persisted desktop preference.
const compactMedia = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia(COMPACT_QUERY)
  : null
const isCompact = ref(compactMedia ? compactMedia.matches : false)
const compactExpanded = ref(false)

if (compactMedia) {
  // Module-level listener: the composable is a singleton that lives for the whole app.
  compactMedia.addEventListener('change', (event) => {
    isCompact.value = event.matches
    // Re-entering the compact range always starts from the rail again.
    compactExpanded.value = false
  })
}

// Leaving drawer mode (resize, rotation) must close the drawer, otherwise it
// would reopen on its own the next time the viewport becomes narrow.
const mobileMedia = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia(MOBILE_QUERY)
  : null

if (mobileMedia) {
  mobileMedia.addEventListener('change', (event) => {
    if (!event.matches) mobileOpen.value = false
  })
}

// What the UI renders: icons-only rail or full sidebar.
const isRail = computed(() =>
  isCompact.value ? !compactExpanded.value : collapsed.value
)

watch(collapsed, (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, String(value))
  } catch {
    // Ignore storage failures; the in-memory state still works.
  }
})

export function useSidebar() {
  // On compact viewports the toggle only flips the session state.
  const toggleCollapsed = () => {
    if (isCompact.value) compactExpanded.value = !compactExpanded.value
    else collapsed.value = !collapsed.value
  }
  const openMobile = () => { mobileOpen.value = true }
  const closeMobile = () => { mobileOpen.value = false }

  return { collapsed, mobileOpen, isCompact, isRail, toggleCollapsed, openMobile, closeMobile }
}
```

## 2. `AppSidebar.vue`

Key behaviors:
- Brand at the top; full name when expanded, monogram when collapsed.
- One `router-link` per route with an inline SVG icon (20px, `stroke="currentColor"`) and a label.
- Use `exact-active-class` for `/` and `active-class` for other routes so nested paths highlight correctly; `router-link` sets `aria-current="page"` on the exact-active link automatically.
- When `isRail` is true, labels are visually hidden and each link gets a `title` for a tooltip.
- Collapse toggle at the bottom with `aria-expanded` and an `aria-label`.
- On mobile (drawer mode) the collapse toggle is hidden and navigating closes the drawer.

```vue
<template>
  <aside
    class="sidebar"
    :class="{ collapsed: isRail, 'mobile-open': mobileOpen }"
    :aria-label="t('nav.menu')"
  >
    <div class="sidebar-brand">
      <span class="brand-mark" aria-hidden="true">{{ brandInitials }}</span>
      <span class="brand-text">
        <span class="brand-name">{{ t('nav.companyName') }}</span>
        <span class="brand-sub">{{ t('nav.subtitle') }}</span>
      </span>
    </div>

    <nav class="sidebar-nav">
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :exact-active-class="item.exact ? 'active' : ''"
        :active-class="item.exact ? '' : 'active'"
        :title="isRail ? t(item.labelKey) : undefined"
        @click="closeMobile"
      >
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path v-for="(d, i) in item.icon" :key="i" :d="d" />
        </svg>
        <span class="nav-label">{{ t(item.labelKey) }}</span>
      </router-link>
    </nav>

    <button
      type="button"
      class="sidebar-toggle"
      :aria-expanded="!isRail"
      :aria-label="isRail ? t('nav.expand') : t('nav.collapse')"
      @click="toggleCollapsed"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
        <path :d="isRail ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'" />
      </svg>
      <span class="nav-label">{{ t('nav.collapse') }}</span>
    </button>
  </aside>
</template>
```

Icon paths (24x24, stroke) that read well at 20px:

| Purpose | Path data |
|---------|-----------|
| Overview / dashboard | `M3 3h7v9H3z`, `M14 3h7v5h-7z`, `M14 12h7v9h-7z`, `M3 16h7v5H3z` |
| Inventory / box | `M21 8l-9-5-9 5 9 5 9-5z`, `M3 8v8l9 5 9-5V8`, `M12 13v8` |
| Orders / clipboard | `M9 4h6v3H9z`, `M8 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2`, `M9 12h6`, `M9 16h4` |
| Finance / currency | `M12 3v18`, `M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6` |
| Forecast / trend | `M3 17l6-6 4 4 8-8`, `M15 7h6v6` |
| Reports / bar chart | `M4 20V10`, `M10 20V4`, `M16 20v-7`, `M22 20H2` |

```css
.sidebar {
  position: fixed; inset: 0 auto 0 0;
  width: var(--sidebar-w);
  background: var(--sidebar-bg);
  color: var(--sidebar-text);
  display: flex; flex-direction: column;
  border-right: 1px solid var(--sidebar-border);
  z-index: var(--z-sidebar);
  transition: width var(--transition-base), transform var(--transition-base);
}
.sidebar.collapsed { width: var(--sidebar-w-collapsed); }
.sidebar.collapsed .nav-label,
.sidebar.collapsed .brand-text { display: none; }

.sidebar-brand { display: flex; align-items: center; gap: var(--space-3); height: var(--topbar-h); padding: 0 var(--space-4); border-bottom: 1px solid var(--sidebar-border); }
.brand-mark { flex: none; width: 32px; height: 32px; border-radius: var(--radius-md); background: var(--color-primary) /* darker than --sidebar-accent: white initials need AA contrast */; color: #fff; display: grid; place-items: center; font-size: var(--text-sm); font-weight: var(--weight-bold); }

.sidebar-nav { flex: 1; padding: var(--space-3) var(--space-2); display: flex; flex-direction: column; gap: var(--space-1); overflow-y: auto; }
.nav-item {
  display: flex; align-items: center; gap: var(--space-3);
  height: 40px; padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  color: var(--sidebar-text); text-decoration: none;
  font-size: var(--text-base); font-weight: var(--weight-medium);
  transition: background var(--transition-fast), color var(--transition-fast);
}
.nav-item:hover { background: var(--sidebar-bg-hover); color: var(--sidebar-text-active); }
.nav-item.active { background: var(--sidebar-bg-active); color: var(--sidebar-text-active); box-shadow: inset 3px 0 0 var(--sidebar-accent); }
.nav-icon { flex: none; width: 20px; height: 20px; }
.sidebar.collapsed .nav-item { justify-content: center; padding: 0; }

@media (max-width: 768px) {
  /* visibility: hidden takes the closed drawer out of the tab order. It is discrete:
     visible at the start of the opening transition, hidden at the end of the closing one. */
  .sidebar { width: var(--sidebar-w); transform: translateX(-100%); box-shadow: var(--shadow-lg); visibility: hidden; transition: transform var(--transition-base), visibility var(--transition-base); }
  .sidebar.mobile-open { transform: translateX(0); visibility: visible; }
  /* Drawer always shows labels, regardless of the desktop collapsed preference. */
  .sidebar.collapsed { width: var(--sidebar-w); }
  /* Use explicit values: `revert` falls back to the UA default (inline) and breaks flex layouts. */
  .sidebar.collapsed .nav-label { display: inline; }
  .sidebar.collapsed .brand-text { display: flex; flex-direction: column; }
  .sidebar-toggle { display: none; }
}
```

## 3. Shell in the app root

```vue
<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': isRail }">
    <AppSidebar />
    <div v-if="mobileOpen" class="sidebar-backdrop" @click="closeMobile" />

    <div class="app-main">
      <header class="topbar">
        <button type="button" class="topbar-menu" :aria-label="t('nav.menu')" @click="openMobile">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <!-- page-level controls: filters, language, profile -->
      </header>
      <main class="main-content"><router-view /></main>
    </div>
  </div>
</template>
```

```css
.app-main {
  margin-left: var(--sidebar-w);
  min-height: 100vh;
  transition: margin-left var(--transition-base);
}
.app-shell.sidebar-collapsed .app-main { margin-left: var(--sidebar-w-collapsed); }

.topbar {
  position: sticky; top: 0; z-index: var(--z-sticky);
  min-height: var(--topbar-h);
  display: flex; align-items: center; gap: var(--space-3);
  padding: var(--space-2) var(--content-pad);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: saturate(180%) blur(8px);
  border-bottom: 1px solid var(--color-border);
}
.topbar-menu { display: none; }

.main-content {
  max-width: var(--content-max-w);
  margin: 0 auto;
  padding: var(--space-6) var(--content-pad) var(--space-12);
}

/* Hidden by default: only drawer mode shows it, so it can never cover the desktop layout. */
.sidebar-backdrop { display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); z-index: calc(var(--z-sidebar) - 1); }

@media (max-width: 768px) {
  .sidebar-backdrop { display: block; }
  .app-main, .app-shell.sidebar-collapsed .app-main { margin-left: 0; }
  .topbar-menu { display: inline-flex; }
}
```

Close the drawer on Escape (add in the shell's setup, and remove the listener on unmount):

```js
// Escape closes the mobile drawer; the listener is global because focus may be anywhere in the drawer.
const onKeydown = (e) => { if (e.key === 'Escape') closeMobile() }
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
```
