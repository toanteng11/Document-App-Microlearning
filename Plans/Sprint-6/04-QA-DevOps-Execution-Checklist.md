# Sprint 6 QA, DevOps & Execution Checklist

> Closeout status 2026-07-01: Backend and frontend automated QA gates passed. MongoDB Atlas Sprint 6 seed completed. Live browser/Apollo smoke could not be retained from the Codex tool process and is deferred to local manual execution.

---

## 1. Objective

Provide test and execution gates to close Sprint 6 with evidence. This file is used while backend/frontend are being implemented and during final closeout.

---

## 2. Test Traceability Matrix

| Test group | BA tests | Backend coverage | Frontend coverage |
| ---------- | -------- | ---------------- | ----------------- |
| Admin users | `TC-ADMIN-01..05` | GraphQL integration + service validation | Users list/detail routes |
| Audit | `TC-ADMIN-04`, `TC-ADMIN-06..07`, `TC-OPS-04` | Audit persistence + read-only queries | Audit table/drawer |
| Admin courses | Course authorization matrix, `SCR-ADM-04..05` | Admin list/archive/stats tests | Courses list/detail/archive dialog |
| Admin dashboard | `SCR-ADM-01` | Summary query tests | KPI route/component tests |
| Ticket handoff | Sprint 5 ticket tests | Existing ticket regression + assignee admin list | Ticket detail assignee selector |
| Security | `BR-ROLE-*`, `BR-OPS-*`, `TC-SEC-*` relevant | Non-admin forbidden, last-admin protections | Route guards and safe errors |
| UI state | `TC-UI-*` | N/A | Loading/empty/error/forbidden/confirm states |

---

## 3. Backend QA Checklist

### 3.1 Admin Users

- [ ] Admin can list users with pagination.
- [ ] Admin can filter by role.
- [ ] Admin can filter by active/locked status.
- [ ] Admin can search by email/full_name.
- [ ] Admin can view user detail.
- [ ] Learner cannot call `getAllUsers`.
- [ ] Instructor cannot call `getAllUsers`.
- [ ] Admin can update user roles.
- [ ] Empty role list rejected.
- [ ] Duplicate roles do not persist as duplicates.
- [ ] Removing the last active admin role is rejected.
- [ ] Admin cannot lock self.
- [ ] Admin cannot lock last active admin.
- [ ] Admin can lock/unlock another user.
- [ ] Role update writes audit.
- [ ] Lock/unlock writes audit.

### 3.2 Admin Courses

- [ ] Admin can list draft/published/archived courses.
- [ ] Public `getPublishedCourses` still returns only published courses.
- [ ] Admin can filter courses by status/category/level/instructor.
- [ ] Admin can view draft/archived course detail.
- [ ] Non-admin cannot call `getAllCoursesAdmin`.
- [ ] Instructor can access `getCourseStats` only for own course.
- [ ] Admin can access `getCourseStats` for any course.
- [ ] Admin archive without reason is rejected.
- [ ] Admin archive with reason succeeds.
- [ ] Course archive writes audit.

### 3.3 Audit

- [ ] `AuditLog` model writes required fields.
- [ ] Ticket assign/resolve/close now persist audit logs.
- [ ] `getAuditLogs` is admin-only.
- [ ] `getAuditLogs` filters by actor/action/target/date.
- [ ] `getAuditLogs` sorted newest first.
- [ ] `getAuditLogById` returns metadata.
- [ ] No GraphQL mutation can update/delete audit log.
- [ ] Audit metadata excludes password/token/authorization header.

### 3.4 Dashboard

- [ ] Admin dashboard summary returns user counts.
- [ ] Admin dashboard summary returns course counts.
- [ ] Admin dashboard summary returns ticket counts.
- [ ] Admin dashboard summary returns last-24h audit count and recent logs.
- [ ] Non-admin dashboard query is forbidden.

---

## 4. Frontend QA Checklist

### 4.1 Admin Navigation

- [ ] `/admin` opens dashboard.
- [ ] Sidebar has Dashboard, Users, Courses, Tickets, Audit, Notifications, Profile.
- [ ] `/admin/tickets` still opens ticket queue.
- [ ] Non-admin route access is blocked by guard.
- [ ] Mobile/sidebar layout does not overlap text/buttons.

### 4.2 Dashboard UI

- [ ] KPI cards render user/course/ticket/audit counts.
- [ ] Recent audit block renders latest audit.
- [ ] Empty dashboard renders stable zero state.
- [ ] Error state includes retry and safe message.

### 4.3 Users UI

- [ ] Users table renders loading/list/empty/error states.
- [ ] Search filter works.
- [ ] Role filter works.
- [ ] Status filter works.
- [ ] Pagination works.
- [ ] User detail renders identity, roles and status.
- [ ] Role editor prevents empty selection.
- [ ] Role update confirmation appears.
- [ ] Lock/unlock confirmation appears.
- [ ] Self-lock action disabled or safe error rendered.
- [ ] Last-admin protection error rendered safely.

### 4.4 Courses UI

- [ ] Courses table renders loading/list/empty/error states.
- [ ] Status/category/level filters work.
- [ ] Course detail renders instructor, status, price and stats.
- [ ] Archive dialog requires reason.
- [ ] Archive success updates status.
- [ ] Archive error keeps reason text for correction.

### 4.5 Tickets UI

- [ ] Ticket queue still renders from Sprint 5.
- [ ] Ticket detail loads active admin assignee options.
- [ ] Assign button disabled without selected assignee.
- [ ] Assign selected admin calls `assignTicket(ticketId, assignedTo)`.
- [ ] Resolve/close flow from Sprint 5 still works.

### 4.6 Audit UI

- [ ] Audit table renders loading/list/empty/error states.
- [ ] Action filter works.
- [ ] Target/date filters work if implemented.
- [ ] Metadata drawer opens.
- [ ] Metadata drawer is read-only.
- [ ] Long JSON wraps and does not break layout.

---

## 5. Security Checklist

| Risk | Required evidence |
| ---- | ----------------- |
| Non-admin access | Backend forbidden tests + frontend route guard tests |
| Last admin lockout | Backend conflict tests for role removal and lock |
| Audit tampering | No mutation exposed, no service update/delete |
| Sensitive data in audit | Test/inspection confirms no password/token stored |
| Cross-user leakage | Admin APIs intentional; non-admin user list/course admin blocked |
| Inactive account use | Existing `requireActiveUser` still blocks protected API |
| CORS regression | Apollo Sandbox/local frontend origins still allowed |
| Existing Sprint 5 ticket flow | Regression tests remain green |

---

## 6. DevOps / Execution Checklist

### 6.1 Before Coding

- [ ] Confirm backend `.env` connects to MongoDB Atlas/dev DB.
- [ ] Confirm admin account exists or `seed:admin` works.
- [ ] Confirm Sprint 5 tests pass before making Sprint 6 changes.
- [ ] Confirm no port conflict: backend `4000`, frontend `5173`.

### 6.2 During Coding

- [ ] Add/verify model indexes.
- [ ] Keep seed scripts idempotent.
- [ ] Do not add new env variables unless necessary.
- [ ] Use existing error helpers and requestId.
- [ ] Keep GraphQL operation names stable.
- [ ] Keep destructive actions behind confirmation on frontend.
- [ ] Avoid logging password/token/private message body.

### 6.3 Closeout Commands

Backend:

```powershell
cd Backend
npm run lint
npm test
npm run build
```

Frontend:

```powershell
cd Frontend
npm run lint
npm test
npm run build
```

Manual smoke:

```text
1. Start backend.
2. Start frontend.
3. Login admin.
4. Run Apollo examples in `03-Database-GraphQL-API-Plan.md`.
5. Run UI smoke in `06-Sprint-6-Manual-Smoke-Guide.md`.
6. Record result in `Sprint Report.md`.
```

---

## 6.4 Closeout Evidence - 2026-07-01

| Area | Command / check | Result | Notes |
| ---- | --------------- | ------ | ----- |
| Backend lint | `cd Backend && npm run lint` | PASS | ESLint completed |
| Backend tests | `cd Backend && npm test` | PASS | 9 test files, 55 tests |
| Backend build | `cd Backend && npm run build` | PASS | TypeScript compile completed |
| Frontend lint | `cd Frontend && npm run lint` | PASS | ESLint completed |
| Frontend tests | `cd Frontend && npm test` | PASS | 12 test files, 52 tests |
| Frontend build | `cd Frontend && npm run build` | PASS | Vite build completed with known bundle-size warning |
| Database seed | `cd Backend && npm run seed:sprint6` | PASS | Connected to MongoDB Atlas and created/upserted Sprint 6 smoke data |
| Backend live server smoke | `cd Backend && npm run dev` | Deferred | Tool process did not retain/open port 4000; run manually before demo |
| Frontend live UI smoke | `cd Frontend && npm run dev` | Deferred | Run manually with backend active before demo |

---

## 7. Regression Checklist From Sprint 0-5

- [x] Backend health/serverInfo works.
- [x] Auth login/register/logout/reset still works.
- [x] Profile route still works.
- [x] Catalog course list/detail still works.
- [x] Instructor course/section/lesson authoring still works.
- [x] Publish/archive owner rule still works.
- [x] Free enroll still works.
- [x] Mock paid checkout still works.
- [x] Learner dashboard/lesson progress still works.
- [x] Messaging learner/instructor still works.
- [x] Support ticket create/my tickets still works.
- [x] Notification badge/center still works.

---

## 8. Deferred Risks To Track

| Risk | Why not Sprint 6 | Next target |
| ---- | ---------------- | ----------- |
| Audit retention job | Production hardening scope | Sprint 7/8 |
| Upload security | Dedicated production hardening | Sprint 7 |
| Full CSRF strict rollout | Needs broader regression | Sprint 7 |
| Route-level lazy loading | Existing warning, not admin blocker unless build fails | Sprint 7 |
| Support staff role | BA MVP only admin | Future |
| Audit export | Nice-to-have | Future |
