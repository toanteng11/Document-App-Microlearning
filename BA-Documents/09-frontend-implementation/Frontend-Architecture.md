# Frontend Architecture - Microlearning App

> **Mục đích:** Chuẩn hóa kiến trúc frontend để code React/Vite nhất quán với BA, UI/UX và GraphQL contract.  
> **Stack mục tiêu:** React + Vite + Apollo Client + React Router + CSS variables/Tailwind-compatible tokens.  
> **Nguồn liên quan:** `../05-ui-ux`, `../04-api-system/API-Contract-GraphQL.md`, `../08-backend-implementation/GraphQL-Schema-Final.md`.

---

## 1. Architectural Decisions

| Mã | Quyết định | Lý do |
|---|---|---|
| `ADR-FE-001` | React SPA với role-based routing | Hệ thống có nhiều dashboard theo actor |
| `ADR-FE-002` | Apollo Client là data layer chính | Backend dùng GraphQL |
| `ADR-FE-003` | REST upload tách khỏi GraphQL client | Backend upload qua REST |
| `ADR-FE-004` | Auth dựa trên HttpOnly cookie; frontend không đọc token | Giảm rủi ro XSS đánh cắp token |
| `ADR-FE-005` | Component library nội bộ dùng design tokens | Đồng bộ UI giữa Learner/Instructor/Admin |
| `ADR-FE-006` | Route guard kiểm tra `me` + roles, nhưng server vẫn là nguồn quyền cuối | UI guard chỉ giúp UX |
| `ADR-FE-007` | Form validation chạy client trước, server validation là quyết định cuối | UX nhanh nhưng không tin client |

---

## 2. Recommended Folder Structure

```text
frontend/
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── router.jsx
│   │   ├── providers.jsx
│   │   └── layouts/
│   │       ├── PublicLayout.jsx
│   │       ├── AppLayout.jsx
│   │       ├── LearnerLayout.jsx
│   │       ├── InstructorLayout.jsx
│   │       └── AdminLayout.jsx
│   ├── shared/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── styles/
│   │   │   ├── tokens.css
│   │   │   ├── globals.css
│   │   │   └── utilities.css
│   │   └── utils/
│   ├── graphql/
│   │   ├── client.js
│   │   ├── fragments/
│   │   ├── queries/
│   │   ├── mutations/
│   │   └── errorMap.js
│   ├── features/
│   │   ├── auth/
│   │   ├── catalog/
│   │   ├── learner/
│   │   ├── instructor/
│   │   ├── admin/
│   │   ├── messaging/
│   │   ├── tickets/
│   │   ├── notifications/
│   │   └── profile/
│   ├── routes/
│   ├── assets/
│   └── main.jsx
├── tests/
│   ├── unit/
│   ├── component/
│   └── e2e/
└── package.json
```

---

## 3. Module Boundary

| Module | Owns | Không sở hữu |
|---|---|---|
| `auth` | login/register/reset/change password, auth guards | user admin management |
| `catalog` | home, search, course detail public/auth | authoring course editor |
| `learner` | dashboard, enrollments, learning view, progress | instructor analytics |
| `instructor` | course studio, content manager, lesson editors, stats | admin user lock |
| `admin` | admin dashboard, users, courses, tickets, audit | learner progress mutation |
| `messaging` | inbox, conversation, unread state | notification settings |
| `tickets` | create ticket, my tickets, admin ticket workflow | private messages |
| `notifications` | list, badge, mark read | toast implementation |
| `profile` | current user profile and avatar | role assignment |

---

## 4. App Providers

Provider order:

```text
BrowserRouter
  ApolloProvider
    AuthProvider
      ThemeProvider/DesignToken baseline
        ToastProvider
          App
```

Auth source:
- `AuthProvider` should call `me` or `getMyProfile` on app boot.
- Do not store access token in localStorage/sessionStorage.
- Use `credentials: "include"` for GraphQL and upload requests.

---

## 5. Layout System

| Layout | Dùng cho | Ghi chú |
|---|---|---|
| `PublicLayout` | Home, search, course detail, auth pages | Header public, no app sidebar |
| `AppLayout` | Shared authenticated pages | Topbar + notification/profile menu |
| `LearnerLayout` | Learner dashboard/learning/progress | Learning nav and course progress |
| `InstructorLayout` | Course studio/stats/messages | Sidebar authoring |
| `AdminLayout` | Admin dashboard/users/courses/tickets/audit | Dense table-focused layout |

Responsive:
- Mobile: sidebar becomes drawer or bottom navigation for learner.
- Admin tables on mobile need horizontal scroll or compact row card.
- Learning view prioritizes content first, outline collapses.

---

## 6. State Management

| State type | Tool |
|---|---|
| Server data | Apollo Client cache |
| Auth user | AuthProvider + Apollo `me` |
| Form local state | React Hook Form or local state |
| UI transient state | Local component state |
| Toast/modal/drawer | Shared provider/local controlled state |
| Upload progress | Feature-local state |

Avoid duplicating server data in global client store unless there is a clear UX reason.

---

## 7. Error Handling

| Error source | UI behavior |
|---|---|
| `UNAUTHENTICATED` | Redirect login, preserve intended route |
| `FORBIDDEN` | Show 403 state or hide action |
| `BAD_USER_INPUT` | Map `extensions.field` to form field |
| `CONFLICT` | Inline/domain message |
| `PAYMENT_SESSION_EXPIRED` | Payment checkout expired state |
| `RATE_LIMITED` | Toast with retry later message |
| Network error | Retry CTA, offline-safe message |

---

## 8. Frontend Definition of Done

- [ ] Route exists and is protected according to `Route-Map.md`.
- [ ] Screen calls documented query/mutation.
- [ ] Loading, empty, error, forbidden states implemented.
- [ ] Forms validate client-side and show server field errors.
- [ ] UI uses design tokens and shared components.
- [ ] Keyboard navigation works for interactive controls.
- [ ] Apollo cache updates or refetch behavior is defined.
- [ ] Component or E2E tests cover critical path.
