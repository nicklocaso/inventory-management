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
        <svg
          class="nav-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path v-for="d in item.icon" :key="d" :d="d" />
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
      <svg
        class="nav-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path :d="isRail ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'" />
      </svg>
      <span class="nav-label">{{ t('nav.collapse') }}</span>
    </button>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useSidebar } from '../composables/useSidebar'
import { useI18n } from '../composables/useI18n'

const { isRail, mobileOpen, toggleCollapsed, closeMobile } = useSidebar()
const { t } = useI18n()

// `exact: true` for '/' because every path starts with '/', so the default
// prefix-based active-class would highlight Overview on every page.
const navItems = [
  {
    to: '/',
    exact: true,
    labelKey: 'nav.overview',
    icon: ['M3 3h7v9H3z', 'M14 3h7v5h-7z', 'M14 12h7v9h-7z', 'M3 16h7v5H3z']
  },
  {
    to: '/inventory',
    labelKey: 'nav.inventory',
    icon: ['M21 8l-9-5-9 5 9 5 9-5z', 'M3 8v8l9 5 9-5V8', 'M12 13v8']
  },
  {
    to: '/orders',
    labelKey: 'nav.orders',
    icon: [
      'M9 4h6v3H9z',
      'M8 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2',
      'M9 12h6',
      'M9 16h4'
    ]
  },
  {
    to: '/spending',
    labelKey: 'nav.finance',
    icon: ['M12 3v18', 'M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6']
  },
  {
    to: '/demand',
    labelKey: 'nav.demandForecast',
    icon: ['M3 17l6-6 4 4 8-8', 'M15 7h6v6']
  },
  {
    to: '/reports',
    labelKey: 'nav.reports',
    icon: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M22 20H2']
  }
]

// Monogram: first letter of the first two words of the company name.
const brandInitials = computed(() => {
  const words = t('nav.companyName').trim().split(/\s+/).filter(Boolean)
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toUpperCase()
})
</script>

<style scoped>
.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  width: var(--sidebar-w);
  background: var(--sidebar-bg);
  color: var(--sidebar-text);
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--sidebar-border);
  z-index: var(--z-sidebar);
  transition: width var(--transition-base), transform var(--transition-base);
}

.sidebar.collapsed {
  width: var(--sidebar-w-collapsed);
}

.sidebar.collapsed .nav-label,
.sidebar.collapsed .brand-text {
  display: none;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: var(--topbar-h);
  padding: 0 var(--space-4);
  border-bottom: 1px solid var(--sidebar-border);
}

.sidebar.collapsed .sidebar-brand {
  justify-content: center;
  padding: 0;
}

.brand-mark {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  /* Darker than --sidebar-accent so white initials meet WCAG AA contrast */
  background: var(--color-primary);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}

.brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.brand-name {
  font-size: var(--text-base);
  font-weight: var(--weight-semibold);
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand-sub {
  font-size: var(--text-xs);
  color: var(--sidebar-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-nav {
  flex: 1;
  padding: var(--space-3) var(--space-2);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  overflow-y: auto;
}

.nav-item,
.sidebar-toggle {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: 40px;
  padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  color: var(--sidebar-text);
  text-decoration: none;
  font-family: inherit;
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  transition: background var(--transition-fast), color var(--transition-fast);
}

.nav-item:hover,
.sidebar-toggle:hover {
  background: var(--sidebar-bg-hover);
  color: var(--sidebar-text-active);
}

.nav-item.active {
  background: var(--sidebar-bg-active);
  color: var(--sidebar-text-active);
  box-shadow: inset 3px 0 0 var(--sidebar-accent);
}

.nav-item:focus-visible,
.sidebar-toggle:focus-visible {
  outline: 2px solid var(--sidebar-accent);
  outline-offset: -2px;
}

.nav-icon {
  flex: none;
  width: 20px;
  height: 20px;
}

.nav-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar.collapsed .nav-item,
.sidebar.collapsed .sidebar-toggle {
  justify-content: center;
  padding: 0;
}

.sidebar-toggle {
  flex: none;
  width: calc(100% - var(--space-4));
  margin: var(--space-2);
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
}

@media (max-width: 768px) {
  .sidebar {
    width: var(--sidebar-w);
    transform: translateX(-100%);
    box-shadow: var(--shadow-lg);
    /* Hidden drawer must leave the tab order. visibility is discrete: it flips to
       visible at the start of the opening transition and to hidden at the end of
       the closing one, so the slide animation is preserved. */
    visibility: hidden;
    transition: transform var(--transition-base), visibility var(--transition-base);
  }

  .sidebar.mobile-open {
    transform: translateX(0);
    visibility: visible;
  }

  /* Drawer always shows labels, regardless of the desktop collapsed preference. */
  .sidebar.collapsed {
    width: var(--sidebar-w);
  }

  /* Explicit values, not `revert`: revert would fall back to the UA default
     (inline) and drop the column layout of .brand-text. */
  .sidebar.collapsed .nav-label {
    display: inline;
  }

  .sidebar.collapsed .brand-text {
    display: flex;
  }

  .sidebar.collapsed .sidebar-brand {
    justify-content: flex-start;
    padding: 0 var(--space-4);
  }

  .sidebar.collapsed .nav-item {
    justify-content: flex-start;
    padding: 0 var(--space-3);
  }

  .sidebar-toggle {
    display: none;
  }
}
</style>
