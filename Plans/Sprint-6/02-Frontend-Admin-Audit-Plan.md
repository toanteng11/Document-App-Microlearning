# Sprint 6 Frontend Plan - Admin Management & Audit

> Implementation status 2026-07-01: Completed automated frontend implementation. Evidence: `cd Frontend && npm run lint`, `npm test`, `npm run build` all passed. Live browser smoke is deferred to local manual verification.

---

## 1. Objective

Build the admin console UI required by BA screens `SCR-ADM-01..08`:

- Admin dashboard.
- Admin users list/detail.
- Admin courses list/detail.
- Existing admin ticket queue/detail with better assignee selector.
- Audit log viewer.

The UI must use existing React Router, Apollo Client, shared auth guards, shared layout styles and existing components where possible.

---

## 2. Routes

| Screen | Route | Component | Guard | Main API |
| ------ | ----- | --------- | ----- | -------- |
| `SCR-ADM-01` Dashboard | `/admin` | `AdminDashboardPage` | admin | `getAdminDashboardSummary` |
| `SCR-ADM-02` Users | `/admin/users` | `AdminUsersPage` | admin | `getAllUsers` |
| `SCR-ADM-03` User Detail | `/admin/users/:userId` | `AdminUserDetailPage` | admin | `getUserById`, `updateUserRole`, `toggleUserActive` |
| `SCR-ADM-04` Courses | `/admin/courses` | `AdminCoursesPage` | admin | `getAllCoursesAdmin` |
| `SCR-ADM-05` Course Detail | `/admin/courses/:courseId` | `AdminCourseDetailPage` | admin | `getCourseById`, `getCourseStats`, `archiveCourse` |
| `SCR-ADM-06` Tickets | `/admin/tickets` | Existing `AdminTicketsPage` | admin | `getAllTickets`, `getAllUsers(role: admin, is_active: true)` |
| `SCR-ADM-07` Ticket Detail | `/admin/tickets/:ticketId` | Existing `AdminTicketDetailPage` | admin | ticket mutations + admin assignee list |
| `SCR-ADM-08` Audit Log | `/admin/audit-logs` | `AdminAuditLogsPage` | admin | `getAuditLogs`, `getAuditLogById` |

---

## 3. Files To Add Or Update

| Path | Action | Purpose |
| ---- | ------ | ------- |
| `Frontend/src/app/router.tsx` | Update | Add Sprint 6 admin routes; `/admin` becomes dashboard |
| `Frontend/src/app/layouts/AdminLayout.tsx` | Update | Nav links: Dashboard, Users, Courses, Tickets, Audit, Notifications, Profile |
| `Frontend/src/features/admin/admin.graphql.ts` | Add | Queries/mutations/fragments for admin module |
| `Frontend/src/features/admin/admin.types.ts` | Add | Typed local UI contracts if no codegen |
| `Frontend/src/features/admin/components/AdminKpiGrid.tsx` | Add | Dashboard KPI cards |
| `Frontend/src/features/admin/components/AdminFilterBar.tsx` | Add | Reusable admin table filters |
| `Frontend/src/features/admin/components/AdminPagination.tsx` | Add or reuse | Pagination controls |
| `Frontend/src/features/admin/components/AdminUserTable.tsx` | Add | User table |
| `Frontend/src/features/admin/components/UserRoleEditor.tsx` | Add | Role checkbox/segmented control with confirmation |
| `Frontend/src/features/admin/components/UserStatusActions.tsx` | Add | Lock/unlock confirmation |
| `Frontend/src/features/admin/components/AdminCourseTable.tsx` | Add | Course table |
| `Frontend/src/features/admin/components/ArchiveCourseDialog.tsx` | Add | Reason-required archive modal |
| `Frontend/src/features/admin/components/AuditLogTable.tsx` | Add | Audit table |
| `Frontend/src/features/admin/components/AuditMetadataDrawer.tsx` | Add | JSON metadata detail |
| `Frontend/src/routes/AdminDashboardPage.tsx` | Add | Admin index |
| `Frontend/src/routes/AdminUsersPage.tsx` | Add | User list |
| `Frontend/src/routes/AdminUserDetailPage.tsx` | Add | User detail/actions |
| `Frontend/src/routes/AdminCoursesPage.tsx` | Add | Course list |
| `Frontend/src/routes/AdminCourseDetailPage.tsx` | Add | Course detail/actions/stats |
| `Frontend/src/routes/AdminAuditLogsPage.tsx` | Add | Audit viewer |
| `Frontend/src/routes/AdminTicketsPage.tsx` | Update | Use assignee selector where practical |
| `Frontend/src/routes/AdminTicketDetailPage.tsx` | Update | Assign selected active admin |
| `Frontend/tests/.../Sprint6Admin.test.tsx` | Add | Route/component tests |

---

## 4. Admin Layout

Navigation order:

1. Dashboard
2. Users
3. Courses
4. Tickets
5. Audit Logs
6. Notifications
7. Profile

Rules:

- Keep `RequireRole roles={["admin"]}` at route level.
- Keep unread notification badge.
- Active link styling should be clear if current shared nav supports it.
- Text must not overflow in sidebar on small widths.
- Do not add marketing/landing content; first screen is the actual admin dashboard.

---

## 5. Admin Dashboard

### 5.1 Layout

Sections:

| Section | Content |
| ------- | ------- |
| Header | Title, short operational date/time context if needed |
| KPI grid | Users, Courses, Tickets, Audit last 24h |
| Ticket queue snapshot | Open/in_progress/urgent counts and link to tickets |
| Course status snapshot | Draft/published/archived counts and link to courses |
| Recent audit | 5 latest audit records and link to audit logs |

### 5.2 States

| State | UI behavior |
| ----- | ----------- |
| Loading | Skeleton/LoadingState |
| Empty | KPI values 0 and guidance-free empty text |
| Error | Safe ErrorState with retry |
| Forbidden | Route guard should redirect/block; do not expose dashboard |

---

## 6. Users UI

### 6.1 Users List

Filters:

| Filter | UI control |
| ------ | ---------- |
| Search | Input, debounce optional |
| Role | Select/segmented control: All/Admin/Instructor/Learner |
| Status | Select: All/Active/Inactive |
| Pagination | Existing pagination pattern |

Columns:

| Column | Notes |
| ------ | ----- |
| Name | full_name, email |
| Roles | badges |
| Status | active/locked badge |
| Created | formatted date |
| Actions | View detail |

### 6.2 User Detail

Content:

- Identity block: name, email, avatar if available.
- Roles editor.
- Active/locked status action.
- Created/updated dates.
- Audit note: "Role/status changes are audited." Keep it short.

Actions:

| Action | UI rule |
| ------ | ------- |
| Update roles | Confirmation before mutation; disable when no role selected |
| Lock user | Confirmation; hide/disable for current admin |
| Unlock user | Confirmation |

Error handling:

- Show field/action-level error for self-lock and last-admin protection.
- Refetch user after successful mutation.
- Refetch audit/dashboard is optional; user detail must show latest user state.

---

## 7. Courses UI

### 7.1 Courses List

Filters:

| Filter | UI control |
| ------ | ---------- |
| Search | Input |
| Status | Select draft/published/archived/all |
| Category | Select from course categories |
| Level | Select |
| Instructor | Text input by id for MVP, optional selector if user API is easy |

Columns:

| Column | Notes |
| ------ | ----- |
| Title | title + instructor |
| Status | badge |
| Category/Level | compact labels |
| Price | free/paid amount |
| Lessons/Enrollments | numbers |
| Updated | date |
| Actions | View detail |

### 7.2 Course Detail

Content:

- Title, description, status, category, level, price.
- Instructor info.
- Stats block: enrollment count, active/completed, avg progress, lesson count.
- Archive action when status is not `archived`.

Archive dialog:

- Reason textarea required for admin.
- Min 10, max 500 chars.
- Confirmation before mutation.
- Success returns to detail or updates detail in place.

---

## 8. Ticket Assignee Selector Improvement

Sprint 5 admin ticket action used a minimal assign flow. Sprint 6 should:

- Query active admins with `getAllUsers(filter: { role: admin, is_active: true })`.
- Show selector in ticket detail.
- Default selected assignee can be current admin.
- Disable assign button until assignee is selected.
- After assign, refetch ticket detail/list.

Keep ticket lifecycle behavior from Sprint 5 unchanged.

---

## 9. Audit Logs UI

### 9.1 Filters

| Filter | UI control |
| ------ | ---------- |
| Actor | Optional actor id/email search if backend supports actorId only in Sprint 6 |
| Action | Text/select from known actions |
| Target type | Select: user/course/support_ticket/system/all |
| Target id | Input |
| Date range | From/to date inputs |

### 9.2 Table Columns

| Column | Notes |
| ------ | ----- |
| Time | `created_at` |
| Actor | full_name/email or `System` |
| Action | stable action badge |
| Target | type + id |
| Request ID | compact copyable text optional |
| Action | Open metadata drawer |

### 9.3 Metadata Drawer

- Read-only JSON display.
- No edit/delete buttons.
- Show request id, ip, user agent when available.
- Use preformatted JSON with wrapping to avoid horizontal overflow.

---

## 10. GraphQL Operations

Recommended operation files:

| Operation | Purpose |
| --------- | ------- |
| `GET_ADMIN_DASHBOARD_SUMMARY` | Dashboard KPI |
| `GET_ALL_USERS` | Users list and admin assignee selector |
| `GET_USER_BY_ID` | User detail |
| `UPDATE_USER_ROLE` | Role update |
| `TOGGLE_USER_ACTIVE` | Lock/unlock |
| `GET_ALL_COURSES_ADMIN` | Course list |
| `GET_ADMIN_COURSE_DETAIL` | Course detail plus stats |
| `ARCHIVE_COURSE_ADMIN` | Archive with reason |
| `GET_AUDIT_LOGS` | Audit table |
| `GET_AUDIT_LOG_BY_ID` | Metadata drawer |

Use fragments:

- `AdminUserFields`
- `AdminCourseFields`
- `AuditLogFields`
- `PaginationFields`

---

## 11. Frontend Test Plan

Create tests around mocked Apollo operations:

| Test | Expected |
| ---- | -------- |
| Dashboard renders KPI | KPI labels and values appear |
| Dashboard error state | Safe error state appears |
| Users list filters | Query variables update after filter submit/change |
| User detail role editor | Prevents empty role; calls mutation with selected roles |
| Self-lock disabled | Current admin lock action disabled or confirmation blocked |
| Courses list filters | Query variables include status/category/instructor |
| Archive dialog | Requires reason and calls mutation |
| Audit list | Renders action/actor/time rows |
| Audit metadata drawer | Opens and displays JSON read-only |
| Admin ticket assign selector | Loads active admins and calls `assignTicket` with selected id |

---

## 12. Frontend Acceptance Checklist

- [x] `/admin` shows dashboard, not ticket queue.
- [x] Admin nav exposes Dashboard, Users, Courses, Tickets, Audit, Notifications, Profile.
- [x] `/admin/users` list/filter/pagination works.
- [x] `/admin/users/:userId` role/status actions work with confirmations.
- [x] `/admin/courses` list/filter/pagination works.
- [x] `/admin/courses/:courseId` detail/archive works.
- [x] `/admin/tickets/:ticketId` supports active admin assignee selector.
- [x] `/admin/audit-logs` list/filter/detail drawer works.
- [x] Non-admin users cannot access admin routes.
- [x] Loading/empty/error/success/forbidden states are present.
- [x] `npm run lint`, `npm test`, `npm run build` pass in `Frontend`.
