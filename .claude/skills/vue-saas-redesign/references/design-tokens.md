# Design Tokens

Paste this block into the global (unscoped) stylesheet. If the project documents its own palette, replace the color values but keep the token names so the rest of the skill's references still apply.

```css
:root {
  /* Spacing: 4px base scale */
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;

  /* Neutrals (slate) */
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-surface-muted: #f1f5f9;
  --color-border: #e2e8f0;
  --color-border-strong: #cbd5e1;
  --color-text: #0f172a;
  --color-text-secondary: #475569;
  --color-text-muted: #64748b;
  --color-text-subtle: #94a3b8;

  /* Brand / interactive */
  --color-primary: #2563eb;
  --color-primary-hover: #1d4ed8;
  --color-primary-soft: #eff6ff;
  --color-focus-ring: rgba(37, 99, 235, 0.35);

  /* Status */
  --color-success: #16a34a;
  --color-success-soft: #dcfce7;
  --color-success-strong: #166534;  /* text on -soft backgrounds (WCAG AA) */
  --color-warning: #d97706;
  --color-warning-soft: #fef3c7;
  --color-warning-strong: #92400e;  /* text on -soft backgrounds (WCAG AA) */
  --color-danger: #dc2626;
  --color-danger-soft: #fee2e2;
  --color-danger-strong: #991b1b;  /* text on -soft backgrounds (WCAG AA) */
  --color-info: #2563eb;
  --color-info-soft: #dbeafe;
  --color-info-strong: #1e40af;  /* text on -soft backgrounds (WCAG AA) */

  /* Chart series (distinct hues for multi-series charts; status meaning still uses --color-*) */
  --chart-1: #2563eb;
  --chart-2: #16a34a;
  --chart-3: #d97706;
  --chart-4: #dc2626;
  --chart-5: #7c3aed;
  --chart-6: #0891b2;

  /* Sidebar (dark) */
  --sidebar-bg: #0f172a;
  --sidebar-bg-hover: #1e293b;
  --sidebar-bg-active: #1e293b;
  --sidebar-text: #cbd5e1;
  --sidebar-text-muted: #94a3b8; /* #64748b is only ~3.7:1 on #0f172a, below AA */
  --sidebar-text-active: #ffffff;
  --sidebar-accent: #3b82f6;
  --sidebar-border: #1e293b;

  /* Typography */
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --text-xs: 0.75rem;     /* 12px */
  --text-sm: 0.8125rem;   /* 13px */
  --text-base: 0.875rem;  /* 14px */
  --text-md: 1rem;        /* 16px */
  --text-lg: 1.25rem;     /* 20px */
  --text-xl: 1.5rem;      /* 24px */
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;

  /* Elevation */
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
  --shadow-lg: 0 12px 32px rgba(15, 23, 42, 0.16);

  /* Layout */
  --sidebar-w: 240px;
  --sidebar-w-collapsed: 64px;
  --topbar-h: 56px;
  --content-max-w: 1440px;
  --content-pad: var(--space-8);

  /* Stacking */
  --z-sticky: 100;
  --z-sidebar: 200;
  --z-dropdown: 1000;
  --z-modal: 2000;
  --z-toast: 3000;

  /* Motion */
  --transition-fast: 120ms ease;
  --transition-base: 200ms ease;
}

@media (max-width: 768px) {
  :root {
    --content-pad: var(--space-4);
  }
}
```

## Snapping legacy values

Map existing hard-coded values to the nearest token. Do not keep one-off values unless they are geometric (chart dimensions, icon sizes).

| Legacy value | Token |
|--------------|-------|
| 2-6px gap/padding | `--space-1` |
| 6-10px, 0.375-0.625rem | `--space-2` |
| 10-14px, 0.75rem | `--space-3` |
| 14-18px, 1rem | `--space-4` |
| 1.125-1.25rem | `--space-5` |
| 1.375-1.75rem | `--space-6` |
| 1.875-2.25rem | `--space-8` |
| radius 3-6px | `--radius-sm` |
| radius 7-10px | `--radius-md` |
| radius 11-16px | `--radius-lg` |
| off-palette blues (#3b82f6, #667eea) | `--color-primary` |
| off-palette greens (#10b981, #22c55e) | `--color-success` |
| off-palette ambers (#f59e0b, #eab308) | `--color-warning` |
| off-palette reds (#ef4444, #f87171) | `--color-danger` |
| greys #94a3b8 / #475569 / #334155 | `--color-text-subtle` / `--color-text-secondary` |

Chart series colors may stay distinct, but define them once as tokens (`--chart-1` ... `--chart-6`) rather than scattering hex values.

## Global component classes

Rewrite the app's shared classes on tokens so views stop redefining them. Typical targets:

```css
.page-header { margin-bottom: var(--space-6); }
.page-header h2 { font-size: var(--text-xl); font-weight: var(--weight-semibold); color: var(--color-text); letter-spacing: -0.01em; }
.page-header p { margin-top: var(--space-1); font-size: var(--text-base); color: var(--color-text-muted); }

.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-5);
  margin-bottom: var(--space-6);
}

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--space-4); margin-bottom: var(--space-6); }

.badge {
  display: inline-flex; align-items: center;
  padding: 2px var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs); font-weight: var(--weight-semibold);
}

:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
```
