# Sprint 8 Frontend Plan - UAT Polish, Performance & Accessibility

---

## 1. Objective

Frontend Sprint 8 makes the app easier to UAT and closer to production quality: reduce bundle warning, add route-level resilience, improve keyboard/accessibility, verify responsive screens and strengthen user-facing error/loading states.

---

## 2. Workstreams

| Workstream | Output |
| ---------- | ------ |
| Performance | Route lazy loading/manual chunks to address Vite chunk-size warning |
| Resilience | Global error boundary and route fallback states |
| UAT polish | Critical screens have clear loading/empty/error/forbidden states |
| Accessibility | Keyboard navigation, focus states, labels and table/form semantics |
| Responsive | Mobile/tablet/desktop smoke for learner/instructor/admin flows |
| Evidence | Frontend UAT/a11y/performance evidence recorded |

---

## 3. Route Lazy Loading Plan

### 3.1 Candidate Split Points

| Area | Routes | Reason |
| ---- | ------ | ------ |
| Auth/Profile | login/register/reset/profile | Small critical base |
| Learner | dashboard/my courses/player/payment | Learner bundle |
| Instructor | course list/create/edit/content/lesson editor | Authoring bundle |
| Admin | dashboard/users/courses/tickets/audit | Admin-only bundle |
| Messaging/Notifications/Tickets | inbox/support/notifications | Secondary bundle |

### 3.2 Implementation Approach

1. Replace direct route imports with `React.lazy`.
2. Wrap route tree with `Suspense` fallback using existing loading component.
3. Keep auth guards outside lazy pages where practical.
4. Preserve route tests.
5. Run build and compare chunk output.

Acceptance:

- [x] Build remains pass.
- [x] Main JS chunk reduced below warning threshold.
- [x] Route tests still pass.
- [x] Direct URL refresh on lazy route is supported by browser router + route-level lazy imports.

---

## 4. Error Boundary & Route Resilience

| Task | Acceptance |
| ---- | ---------- |
| Add app-level `ErrorBoundary` | Unexpected render error shows safe message and retry/home action |
| Add route-level fallback | Lazy routes show consistent loading UI |
| Add GraphQL/network error polish | Critical pages show retry and requestId if available |
| Add 404/forbidden consistency | Unknown/unauthorized routes do not blank page |

Avoid exposing stack traces in UI.

Implementation completed:

- `AppErrorBoundary` wraps `RouterProvider`.
- `LazyRoute` wraps lazy pages with `Suspense` and route-level error fallback.
- `RouteErrorState` handles route errors with safe copy.
- `LoadingState` uses `role="status"`, `aria-live="polite"` and `aria-busy="true"`.
- `ErrorState` uses `role="alert"` and supports retry/home actions.

---

## 5. Accessibility Smoke Scope

| Flow | Checks |
| ---- | ------ |
| Auth | Labels, keyboard submit, error announced |
| Catalog/course detail | Search/filter keyboard, cards/CTA focus |
| Payment mock checkout | Countdown visible, buttons reachable, status clear |
| Lesson player | Lesson navigation, complete action, video controls fallback |
| Instructor course studio | Form labels, upload control, publish checklist, reorder controls |
| Messaging/tickets | Textarea labels, message list semantics, status updates |
| Admin tables | Search/filter, pagination, action buttons, modal/confirm focus |

Acceptance:

- Critical form inputs have labels.
- Focus outline is visible.
- Buttons have accessible names.
- No text overlap at mobile widths.
- Keyboard-only user can complete UAT critical path.

---

## 6. Responsive Smoke Matrix

| Viewport | Purpose |
| -------- | ------- |
| 375x667 | Small mobile |
| 768x1024 | Tablet |
| 1366x768 | Common laptop |
| 1440x900 | Desktop |

Screens:

- Login/register/reset.
- Catalog and course detail.
- Payment checkout.
- Learner lesson player.
- Instructor course editor and lesson editor.
- Messaging inbox and ticket detail.
- Admin dashboard, users, courses, tickets, audit.

---

## 7. Frontend Tests

| Test | Purpose |
| ---- | ------- |
| Route lazy loading test | Critical routes render through Suspense |
| Error boundary test | Render error shows safe fallback |
| Upload regression test | Sprint 7 upload UI still works |
| Admin/instructor/learner route tests | Existing route guards still pass |
| A11Y smoke checklist | Manual or automated assertions for critical labels/buttons |

---

## 8. Frontend Exit Criteria

- [x] `npm run lint` pass.
- [x] `npm test` pass.
- [x] `npm run build` pass.
- [x] Vite chunk-size warning resolved.
- [x] Critical routes work after lazy loading.
- [x] Keyboard/a11y automated smoke completed for route loading/error states.
- [ ] Responsive visual smoke completed for critical screens.
- [x] Evidence recorded in `07-Production-Evidence-Pack.md`.

Build evidence on 2026-07-02:

- Main app chunk: `index-Bwpgjgm7.js` ~29.78 KB, gzip ~8.46 KB.
- Vendor chunks: `vendor-react` ~295.53 KB, `vendor-apollo` ~178.29 KB.
- No Vite chunk-size warning after route lazy loading and vendor-only manual chunk strategy.
