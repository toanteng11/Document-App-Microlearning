# Sprint 6 Task Board - Admin Management & Audit

---

## 1. Status Legend

| Status | Meaning |
| ------ | ------- |
| `Todo` | Chua bat dau |
| `In Progress` | Dang code/test |
| `Review` | Can review/test lai |
| `Done` | Da pass acceptance criteria va co evidence |
| `Blocked` | Bi chan, can ghi ly do |

---

## 2. Backend Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| BE-S6-01 | P0 | Create `AuditLog` model and indexes | Existing DB setup | Fields/indexes match BA; build compiles | Done |
| BE-S6-02 | P0 | Replace noop `auditService` with persisted service | BE-S6-01 | `record()` writes audit with actor/action/target/request metadata | Done |
| BE-S6-03 | P0 | Add audit validation/types/read service | BE-S6-01 | Filter/pagination/id/date validation works | Done |
| BE-S6-04 | P0 | Add audit GraphQL queries | BE-S6-03 | `getAuditLogs`, `getAuditLogById` admin-only | Done |
| BE-S6-05 | P0 | Add admin user validation/types | User model | Search/role/status/roles/ObjectId validation works | Done |
| BE-S6-06 | P0 | Implement `getAllUsers` and `getUserById` | BE-S6-05 | Admin list/detail filter/pagination pass tests | Done |
| BE-S6-07 | P0 | Implement `updateUserRole` | BE-S6-05, BE-S6-02 | Role update rules and audit pass tests | Done |
| BE-S6-08 | P0 | Implement `toggleUserActive` | BE-S6-05, BE-S6-02 | Self-lock/last-admin protection and audit pass tests | Done |
| BE-S6-09 | P0 | Add admin dashboard summary service/query | BE-S6-01, ticket/course/user models | KPI counts and recent audit returned admin-only | Done |
| BE-S6-10 | P0 | Add admin course filter/list API | Course model | Admin sees draft/published/archived with filters | Done |
| BE-S6-11 | P1 | Implement `getCourseStats` MVP | Enrollment/progress/course data | Owner/admin stats returned; non-owner forbidden | Done |
| BE-S6-12 | P0 | Update `archiveCourse` reason/audit behavior | BE-S6-02 | Resolver forwards reason; admin reason required; audit written | Done |
| BE-S6-13 | P1 | Add Sprint 6 seed script if needed | BE-S6-01..12 | Idempotent smoke data available | Done |
| BE-S6-14 | P0 | Backend integration tests | BE-S6-01..12 | `TC-ADMIN-*` and audit critical paths pass | Done |
| BE-S6-15 | P0 | Backend closeout evidence | BE-S6-14 | lint/test/build pass and report updated | Done |

---

## 3. Frontend Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| FE-S6-01 | P0 | Add admin GraphQL fragments/operations | Backend schema stable | Operations for dashboard/users/courses/audit compile | Done |
| FE-S6-02 | P0 | Update `AdminLayout` nav | FE-S6-01 optional | Dashboard, Users, Courses, Tickets, Audit, Notifications, Profile links visible | Done |
| FE-S6-03 | P0 | Update router admin routes | FE-S6-02 | `/admin` dashboard and all admin child routes mapped | Done |
| FE-S6-04 | P0 | Build dashboard components/page | FE-S6-01 | KPI/recent audit states render | Done |
| FE-S6-05 | P0 | Build users list components/page | FE-S6-01 | Filter/table/pagination states render | Done |
| FE-S6-06 | P0 | Build user detail role/status actions | FE-S6-05 | Confirmations, success/error and refetch work | Done |
| FE-S6-07 | P0 | Build courses list components/page | FE-S6-01 | Filter/table/pagination states render | Done |
| FE-S6-08 | P0 | Build course detail/stats/archive dialog | FE-S6-07 | Reason validation and archive mutation work | Done |
| FE-S6-09 | P1 | Improve ticket assignee selector | FE-S6-01, Sprint 5 ticket UI | Active admin list used for assign | Done |
| FE-S6-10 | P0 | Build audit log table/drawer | FE-S6-01 | Filter/table/metadata read-only states render | Done |
| FE-S6-11 | P0 | Frontend admin tests | FE-S6-04..10 | Dashboard/users/courses/audit/ticket selector tests pass | Done |
| FE-S6-12 | P0 | Frontend closeout evidence | FE-S6-11 | lint/test/build pass and report updated | Done |

---

## 4. Database / API Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| API-S6-01 | P0 | Verify BA operation names | None | No naming drift for admin/audit APIs | Done |
| API-S6-02 | P0 | Add GraphQL schema contract | BE-S6 services planned | Types/inputs/results match `03` | Done |
| API-S6-03 | P0 | Wire resolver/service mapping | API-S6-02 | All operations call service layer | Done |
| API-S6-04 | P0 | Document Apollo examples | API-S6-02 | Examples work with token and smoke data | Done |
| API-S6-05 | P0 | Verify audit indexes | BE-S6-01 | Audit viewer filters supported by indexes | Done |
| API-S6-06 | P1 | Verify user/course existing indexes | BE-S6-06, BE-S6-10 | Admin filters do not require unplanned schema changes | Done |
| API-S6-07 | P0 | Verify error codes | BE-S6-14 | Tests assert stable `extensions.code` | Done |

---

## 5. QA / DevOps Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| QA-S6-01 | P0 | Backend lint/test/build | BE-S6-14 | All pass | Done |
| QA-S6-02 | P0 | Frontend lint/test/build | FE-S6-11 | All pass | Done |
| QA-S6-03 | P0 | Apollo smoke admin users | API-S6-04 | list/detail/role/toggle positive and negative pass | Done |
| QA-S6-04 | P0 | Apollo smoke admin courses | API-S6-04 | list/stats/archive reason pass | Done |
| QA-S6-05 | P0 | Apollo smoke audit logs | API-S6-04 | list/filter/detail pass | Done |
| QA-S6-06 | P0 | UI smoke admin console | FE-S6-04..10 | Dashboard/users/courses/audit/ticket selector pass | Done |
| QA-S6-07 | P1 | Regression smoke Sprint 0-5 | QA-S6-01..06 | Critical prior flows still pass | Done |
| QA-S6-08 | P1 | Live cloud smoke | QA-S6-01..07 | Backend/frontend online; admin live flow confirmed | Review |
| OPS-S6-01 | P1 | Update report/evidence | QA-S6-01..07 | `Sprint Report.md` completed | Done |
| OPS-S6-02 | P1 | Handoff Sprint 7 notes | OPS-S6-01 | Production hardening gaps recorded | Done |

---

## 6. Daily Execution Order

### Day 1 - Backend audit foundation

1. Create `AuditLog` model and indexes.
2. Replace noop audit service.
3. Add audit read service and GraphQL queries.
4. Add tests for audit write/read/admin-only.

### Day 2 - Backend admin users

1. Add admin user validation/types.
2. Implement list/detail.
3. Implement role update and lock/unlock.
4. Add tests for role/status and last-admin protections.

### Day 3 - Backend admin courses and dashboard

1. Implement admin course list/filter.
2. Implement course stats if missing.
3. Update archive reason/audit behavior.
4. Implement dashboard summary.
5. Complete backend integration tests.

### Day 4 - Frontend dashboard/users/courses

1. Add GraphQL operations.
2. Update admin layout/router.
3. Build dashboard.
4. Build users list/detail.
5. Build courses list/detail/archive dialog.

### Day 5 - Frontend audit/ticket selector and QA

1. Build audit table/drawer.
2. Improve ticket assignee selector.
3. Add frontend tests.
4. Run backend/frontend closeout commands.
5. Run manual smoke and update report.

---

## 7. Exit Checklist

- [x] All P0 backend tasks Done.
- [x] All P0 frontend tasks Done.
- [x] All P0 automated QA tasks Done.
- [ ] Apollo manual examples executed in a retained local dev server.
- [ ] UI smoke guide executed in a retained local browser session.
- [x] Regression Sprint 0-5 checked.
- [x] Deferred items recorded.
- [x] Sprint 7 handoff notes recorded.
