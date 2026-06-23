# Component Spec - Frontend

> **Mục đích:** Chuẩn hóa component API, state và behavior để UI code nhất quán.  
> **Nguồn:** `../05-ui-ux/uiuix-design/UI-Design-Report.md`.

---

## 1. Component Principles

| Rule | Specification |
|---|---|
| Controlled where necessary | Form fields, modals, tabs and upload progress should be controlled |
| Accessible by default | Label, aria, keyboard, focus visible |
| Stable dimensions | Buttons, table rows, cards should not resize on loading/hover |
| Role-aware but not hard-coded | Role color passed via variant/token, not duplicated style |
| Server error aware | Components accept field/server error messages |

---

## 2. Button

Props:

| Prop | Type | Required | Notes |
|---|---|---:|---|
| `variant` | `primary secondary ghost danger icon` | No | default `secondary` |
| `size` | `sm md lg` | No | default `md` |
| `loading` | boolean | No | disables click, keeps width stable |
| `disabled` | boolean | No | needs disabled reason if important |
| `icon` | ReactNode | No | icon before label |
| `ariaLabel` | string | Conditionally | required for icon-only |

States:
- default, hover, focus, active, disabled, loading.

Rules:
- Primary button max one per task region.
- Danger button requires confirm modal for destructive actions.

---

## 3. FormField / Input / Select / Textarea

Props:

| Prop | Type | Notes |
|---|---|---|
| `label` | string | Required visible label |
| `name` | string | Field name |
| `value` | string | Controlled |
| `error` | string | Field-level error |
| `helperText` | string | Optional |
| `disabled` | boolean | Optional |
| `readOnly` | boolean | Optional |
| `required` | boolean | Show required cue |

Rules:
- Placeholder cannot replace label.
- Error text appears below field.
- `aria-invalid` true when error exists.
- Associate error by `aria-describedby`.

---

## 4. Modal / ConfirmDialog

Use cases:
- Delete draft course.
- Archive course.
- Lock user.
- Assign/resolve/close ticket.
- Re-enroll progress reset confirmation.

Required behavior:

| Behavior | Rule |
|---|---|
| Focus trap | Required while modal open |
| Escape close | Allowed unless destructive loading |
| Outside click | Optional, disable during loading |
| Initial focus | Primary safe action or heading |
| Destructive confirm | Button label must name action |

ConfirmDialog props:

| Prop | Type |
|---|---|
| `title` | string |
| `description` | string |
| `confirmLabel` | string |
| `variant` | `danger warning primary` |
| `loading` | boolean |

---

## 5. DataTable

Use cases:
- Admin users, courses, tickets, audit logs.
- Instructor course list.

Features:

| Feature | Required |
|---|---|
| Pagination | Yes |
| Loading skeleton | Yes |
| Empty state | Yes |
| Sort | Optional per screen |
| Filter bar | Required for admin tables |
| Row actions menu | Required for dense admin actions |
| Mobile fallback | Horizontal scroll or row cards |

Column spec should define:

```text
key, label, width, render, sortable, hideOnMobile
```

---

## 6. Sidebar / NavItem

Props:

| Prop | Type |
|---|---|
| `items` | NavItem[] |
| `activePath` | string |
| `role` | Role |
| `collapsed` | boolean |
| `unreadCounts` | object |

NavItem:

```text
label, icon, href, roles, badgeCount, disabledReason
```

Rules:
- Hide unauthorized item.
- Show badge max `99+`.
- Icon-only collapsed state requires tooltip.

---

## 7. CourseCard

Use cases:
- Catalog, learner dashboard, instructor list compact.

Props:

| Prop | Notes |
|---|---|
| `course` | Course summary |
| `variant` | `catalog learner instructor admin` |
| `progress` | learner only |
| `status` | instructor/admin |
| `primaryAction` | CTA config |

States:
- loading skeleton
- archived/locked
- paid checkout mock in MVP, provider payment outside MVP
- enrolled/completed/cancelled

---

## 8. LessonList / LessonItem

Rules:
- Show locked state if lesson not free and user not enrolled.
- Show type icon for video/flashcard/article.
- Show completion state.
- Do not reveal protected content body in public catalog.
- Reorder handles must have keyboard fallback.

---

## 9. Toast / Alert / EmptyState

Toast:

| Variant | Use |
|---|---|
| success | Mutation success |
| error | API/network fail |
| warning | Paid course blocked, publish missing requirement |
| info | Background update |

EmptyState:
- Title, description, primary action.
- No marketing-style hero inside app tools.

Alert:
- Inline domain alerts: publish blocked, locked account, payment session expired.

---

## 10. Upload Components

Components:
- `FileDropzone`
- `UploadProgress`
- `FilePreview`
- `UploadError`

Rules:
- Validate type/size before request.
- Show progress.
- Allow retry after failure.
- Attach URL through GraphQL mutation after upload success.

---

## 11. Component Test Checklist

- [ ] Renders default state.
- [ ] Renders loading/disabled/error states.
- [ ] Keyboard accessible.
- [ ] Screen reader labels present.
- [ ] Long text does not overflow.
- [ ] Mobile layout does not overlap.
