import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'sidebar-collapsed'

// Viewport range where the sidebar defaults to the icons-only rail.
// Must stay in sync with the `max-width: 768px` drawer breakpoint in the CSS.
// Range syntax (strict `<`) leaves no gap at fractional widths (e.g. 768.5px
// under browser zoom), which `min-width: 769px` would.
const COMPACT_QUERY = '(768px < width < 1280px)'
// Same breakpoint as the CSS drawer mode.
const MOBILE_QUERY = '(max-width: 768px)'

// The collapsed preference is persisted so it survives reloads.
// localStorage access is wrapped because it can throw (e.g. blocked storage in private mode).
const readInitialCollapsed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

// Shared sidebar state (singleton pattern, same as useFilters)
// `collapsed` is the user's desktop preference (>= 1280px) and is persisted.
const collapsed = ref(readInitialCollapsed())
// The mobile drawer is intentionally not persisted: it should always start closed.
const mobileOpen = ref(false)

// Compact viewports get the rail by default. Expanding it there is a temporary,
// session-only choice so it never overwrites the persisted desktop preference.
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

// What the UI should actually render: icons-only rail or full sidebar.
const isRail = computed(() =>
  isCompact.value ? !compactExpanded.value : collapsed.value
)

watch(collapsed, (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, String(value))
  } catch {
    // Ignore storage failures; the in-memory state still works for this session.
  }
})

export function useSidebar() {
  // On compact viewports the toggle only flips the session state, so the
  // persisted desktop preference is left untouched.
  const toggleCollapsed = () => {
    if (isCompact.value) {
      compactExpanded.value = !compactExpanded.value
    } else {
      collapsed.value = !collapsed.value
    }
  }

  const openMobile = () => {
    mobileOpen.value = true
  }

  const closeMobile = () => {
    mobileOpen.value = false
  }

  return {
    // State
    collapsed,
    mobileOpen,
    isCompact,
    isRail,

    // Methods
    toggleCollapsed,
    openMobile,
    closeMobile
  }
}
