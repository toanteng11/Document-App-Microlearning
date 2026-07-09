# Sprint 6 Overview - Admin Management & Audit

---

## 1. Sprint Goal

Sprint 6 bien admin area tu "ticket workflow toi thieu" thanh "operations console" dung duoc cho MVP. Sau Sprint 5, he thong da co auth, course, learning, payment mock, messaging, ticket va notification. Sprint 6 them bon lop:

1. **Admin dashboard:** KPI tong quan ve users, courses, tickets va audit gan day.
2. **User management:** list/detail/filter, role update, lock/unlock, rule bao ve admin.
3. **Course administration:** list tat ca course, xem detail, archive course voi reason va audit.
4. **Audit viewer:** ghi audit vao DB va cho admin xem read-only.

Scope nay bam theo roadmap: `Sprint 6 | Admin/audit | Admin users/courses/tickets/audit, role/lock/archive, audit evidence`.

---

## 2. BA Traceability

| Area | BA reference | Sprint 6 coverage |
| ---- | ------------ | ----------------- |
| Admin users | `FR-011`, `FR-012`, `BR-ROLE-04`, `TC-ADMIN-01..05` | `getAllUsers`, `getUserById`, `updateUserRole`, `toggleUserActive` |
| Admin courses | `SCR-ADM-04`, `SCR-ADM-05`, course authorization matrix | `getAllCoursesAdmin`, admin-visible `getCourseById`, `archiveCourse(reason)` |
| Audit log | `FR-060`, `FR-061`, `FR-105`, `BR-OPS-03..04`, `TC-ADMIN-06..07` | persisted `audit_logs`, `getAuditLogs`, `getAuditLogById`, read-only UI |
| Admin dashboard | `SCR-ADM-01`, Implementation Roadmap M4 | KPI cards for users/courses/tickets, recent audit |
| Ticket handoff | Sprint 5 handoff | active admin assignee selector using admin user list |
| Screens | `SCR-ADM-01..08` | Admin dashboard, users, user detail, courses, course detail, tickets, ticket detail, audit logs |
| Frontend routes | Route map admin section | `/admin`, `/admin/users`, `/admin/users/:userId`, `/admin/courses`, `/admin/courses/:courseId`, `/admin/tickets`, `/admin/tickets/:ticketId`, `/admin/audit-logs` |

---

## 3. Current Baseline From Sprint 5

| Existing item | Status before Sprint 6 | Sprint 6 action |
| ------------- | ---------------------- | --------------- |
| `AdminLayout` | Exists but nav has dashboard/tickets/notifications/profile only | Expand nav with Users, Courses, Audit |
| `/admin` route | Points to ticket queue | Replace index with dashboard; keep `/admin/tickets` for tickets |
| Ticket lifecycle | Done | Add assignee selector and dashboard KPI usage |
| `auditService` | Noop service | Replace with DB-backed immutable audit service |
| `users` module | Profile exists; README already names admin user scope | Add admin user service/validation/resolvers |
| Course service | Public/instructor course APIs and archive baseline exist | Add admin list/stats behavior and admin archive reason/audit |
| GraphQL `JSON` scalar | Exists | Use for audit metadata |
| Tests | Backend/frontend Sprint 5 passed | Add admin/audit tests and regression gates |

---

## 4. Actor Scope

| Actor | Can do in Sprint 6 | Cannot do in Sprint 6 |
| ----- | ------------------ | --------------------- |
| Admin | View dashboard, list/filter users, update roles, lock/unlock users, list all courses, archive course, assign tickets, view audit logs | Hard delete data, edit audit logs, view private messages without explicit future feature |
| Learner | Use existing learning/messages/tickets/notifications | Access any `/admin/*` route or admin GraphQL API |
| Instructor | Use existing course authoring/messages/tickets/notifications | Access admin user/course list unless own course APIs allow it |
| System | Persist audit events from sensitive mutations | Manually create audit from UI |

---

## 5. In Scope

### Backend

- Add `AuditLog` Mongoose model and indexes.
- Replace noop `auditService` with persisted append-only service.
- Add audit list/detail service for admin.
- Add admin user validation/service:
  - `getAllUsers(filter, pagination)`
  - `getUserById(id)`
  - `updateUserRole(userId, roles)`
  - `toggleUserActive(userId, isActive)`
- Add rules:
  - Non-admin cannot use admin APIs.
  - Admin cannot lock self.
  - System cannot end with zero active admin.
  - Admin cannot remove own last admin role.
  - Role list cannot be empty and cannot contain duplicates.
- Add admin course service:
  - `getAllCoursesAdmin(filter, pagination)`
  - `getCourseStats(courseId)` if not already implemented.
  - `archiveCourse(id, reason)` passes reason from GraphQL, requires reason for admin archive and writes audit.
- Add dashboard summary query.
- Add seed fixtures for Sprint 6 admin smoke if needed.
- Add backend tests for `TC-ADMIN-01..07`.

### Frontend

- Expand `AdminLayout` navigation.
- Add admin dashboard route `/admin`.
- Add user list/detail routes.
- Add course list/detail routes.
- Keep ticket routes and add admin assignee selector.
- Add audit log list/detail drawer route.
- Add GraphQL operations/fragments for Sprint 6.
- Add loading, empty, error, forbidden, confirmation and success states.
- Add frontend tests for admin routes/components.

### QA/DevOps

- Backend lint/test/build.
- Frontend lint/test/build.
- Apollo smoke for admin APIs.
- UI smoke for admin dashboard/users/courses/audit.
- Regression smoke for Sprint 0-5 critical flows.
- Record evidence in `Sprint Report.md`.

---

## 6. Out Of Scope

| Item | Target |
| ---- | ------ |
| Upload and media production security | Sprint 7 |
| Health/ready/jobs/evidence pack | Sprint 7/8 production hardening |
| Lazy loading/code splitting for all routes | Sprint 7 unless bundle warning blocks build |
| Audit retention/archive job | Sprint 7/8 |
| Admin export reports | Future |
| Real payment gateway reconciliation | Future because payment is mock by BA decision |
| Support staff role and granular permissions | Future RBAC |
| Restore archived course | Future after BA adds state transition |

---

## 7. Definition Of Ready

| Item | Ready criteria |
| ---- | -------------- |
| Sprint 5 closed | Messaging/tickets/notifications complete and report available |
| Admin test user exists | Seed/admin account can login and has `admin` role |
| User/course/ticket data exists | Enough data for list/filter/detail/KPI smoke |
| API contract understood | Use existing BA names where available: `getAllUsers`, `getUserById`, `updateUserRole`, `toggleUserActive`, `getAllCoursesAdmin`, `getCourseStats`, `getAuditLogs`, `getAuditLogById` |
| UI routes clear | Admin routes from `Route-Map.md` are final for Sprint 6 |
| Audit policy clear | Audit is append-only and admin read-only |

---

## 8. Definition Of Done

| Gate | Criteria |
| ---- | -------- |
| Admin dashboard | `/admin` shows KPI cards and recent audit/ticket context |
| User admin | Admin can list/filter/detail/update roles/lock/unlock; guard rules pass |
| Course admin | Admin can list all courses, open detail and archive with reason |
| Ticket improvement | Admin can choose active admin assignee from user list |
| Audit persistence | Sensitive admin actions write `audit_logs` documents |
| Audit viewer | Admin can list/filter/detail audit logs; no write mutation exists |
| Security | Non-admin blocked from all admin APIs and routes |
| Frontend | Required screens have loading/empty/error/forbidden/confirm/success states |
| Tests | Backend and frontend tests cover `TC-ADMIN-*` critical paths |
| Evidence | Lint/test/build result and manual smoke result recorded in `Sprint Report.md` |

---

## 9. Recommended Implementation Order

1. Add `AuditLog` model and DB-backed `AuditService`.
2. Add audit query service and GraphQL read APIs.
3. Add admin user service/validation and GraphQL APIs.
4. Add admin dashboard summary query.
5. Add admin course list/stats and archive reason/audit behavior.
6. Update ticket assign frontend to use admin list.
7. Add backend tests for admin users/courses/audit.
8. Add frontend GraphQL operations and admin layout nav.
9. Add admin dashboard.
10. Add users list/detail.
11. Add courses list/detail.
12. Add audit log list/detail drawer.
13. Add frontend tests.
14. Run closeout QA and update report.

---

## 10. Sprint Demo Script

1. Login as admin.
2. Open `/admin`, verify users/courses/tickets/audit KPI.
3. Open `/admin/users`, filter by `learner`, search by email.
4. Open a learner detail, add `instructor` role, then restore role if needed.
5. Try to lock current admin account and verify UI/API blocks it.
6. Lock/unlock a non-admin test account.
7. Open `/admin/courses`, filter by status/category/instructor.
8. Open a published course detail, archive it with a reason.
9. Open `/admin/tickets`, assign a ticket to a selected active admin.
10. Open `/admin/audit-logs`, filter by actor/action and inspect metadata.
11. Login as learner and verify `/admin` is blocked.
12. Run regression: login, catalog, learner learning, instructor course list, notifications.

