# Design Tokens Implementation

> **Mục đích:** Chuyển design token từ UI report thành spec triển khai CSS/React.  
> **Nguồn:** `../05-ui-ux/uiuix-design/UI-Design-Report.md`.

---

## 1. Token File Structure

```text
src/shared/styles/
├── tokens.css
├── globals.css
├── components.css
└── utilities.css
```

Nếu dùng Tailwind, `tokens.css` vẫn là nguồn sự thật cho CSS variables; Tailwind config map lại từ variables.

---

## 2. Color Tokens

```css
:root {
  --color-primary-50: #eff6ff;
  --color-primary-600: #2563eb;
  --color-primary-700: #1d4ed8;

  --color-ink-900: #111827;
  --color-ink-700: #374151;
  --color-ink-500: #6b7280;
  --color-ink-300: #d1d5db;

  --color-surface: #ffffff;
  --color-canvas: #f7f8fa;
  --color-border: #dde3ea;

  --success-50: #f0fdf4;
  --success-600: #16a34a;
  --warning-50: #fffbeb;
  --warning-600: #d97706;
  --danger-50: #fef2f2;
  --danger-600: #dc2626;

  --actor-learner: #2563eb;
  --actor-instructor: #7c3aed;
  --actor-admin: #0f766e;
  --actor-support: #ea580c;
  --actor-moderator: #0891b2;
}
```

Usage:

| Token | Use |
|---|---|
| `--color-primary-600` | Primary CTA, active link |
| `--actor-*` | Role/module accent |
| `--success-*` | Completed/resolved |
| `--warning-*` | Draft/pending |
| `--danger-*` | Error/destructive |

---

## 3. Typography Tokens

```css
:root {
  --font-sans: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

  --text-xs: 12px;
  --text-sm: 14px;
  --text-md: 16px;
  --text-lg: 19px;
  --text-xl: 23px;
  --text-2xl: 28px;
  --text-3xl: 33px;

  --leading-xs: 16px;
  --leading-sm: 20px;
  --leading-md: 24px;
  --leading-lg: 28px;
  --leading-xl: 32px;
  --leading-2xl: 36px;
  --leading-3xl: 40px;
}
```

Rules:
- No negative letter spacing.
- Do not scale font size by viewport width.
- Compact panels use `text-sm`/`text-md`, not hero type.

---

## 4. Spacing Tokens

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
}
```

Layout values:

```css
:root {
  --topbar-height: 64px;
  --sidebar-width: 264px;
  --sidebar-width-wide: 280px;
  --sidebar-width-collapsed: 72px;
  --content-max-width: 1440px;
}
```

---

## 5. Radius, Border, Shadow

```css
:root {
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;

  --border-default: 1px solid var(--color-border);

  --shadow-sm: 0 1px 2px rgba(17, 24, 39, 0.06);
  --shadow-md: 0 8px 24px rgba(17, 24, 39, 0.08);
}
```

Rules:
- Card radius default `8px`.
- Do not nest cards inside cards.
- Use full-width layout sections, not floating decorative panels.

---

## 6. Focus & Interaction Tokens

```css
:root {
  --focus-ring: 0 0 0 3px rgba(37, 99, 235, 0.24);
  --transition-fast: 120ms ease;
  --transition-base: 180ms ease;
}
```

Accessibility:
- Every interactive control must have visible focus.
- Icon-only controls require accessible label.
- Target size should satisfy WCAG 2.2 AA expectation for important controls.

---

## 7. Status Token Mapping

| Domain status | Token | Label |
|---|---|---|
| `draft` | warning | Draft |
| `published` | success | Published |
| `archived` | neutral/danger | Archived |
| `active` | primary/success | Active |
| `completed` | success | Completed |
| `cancelled` | neutral | Cancelled |
| `open` | warning | Open |
| `in_progress` | primary | In progress |
| `resolved` | success | Resolved |
| `closed` | neutral | Closed |
| locked user | danger | Locked |

Do not use color alone. Always display a text label.

---

## 8. Token QA Checklist

- [ ] Tokens imported once in app root.
- [ ] No hard-coded one-off colors in feature screens.
- [ ] Component states use shared tokens.
- [ ] Mobile/desktop spacing uses token scale.
- [ ] Contrast checked for text and badges.
