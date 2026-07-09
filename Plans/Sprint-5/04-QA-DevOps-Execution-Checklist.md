# Sprint 5 QA, DevOps & Execution Checklist

---

## 1. Objective

Provide test and execution gates to close Sprint 5 with evidence. This file is the checklist QA/DevOps uses while backend/frontend are being implemented.

---

## 2. Test Traceability Matrix

| Test group | BA tests | Backend coverage | Frontend coverage |
| ---------- | -------- | ---------------- | ----------------- |
| Messaging | `TC-MSG-01..06` | GraphQL integration + service tests | Inbox route/components |
| Ticket | `TC-TICKET-01..06` | GraphQL integration + service tests | Ticket form/list/admin workflow |
| Notification | `TC-NOTIF-01..06` | GraphQL integration + service tests | Notification center/badge |
| UI state | `TC-UI-01..04` | N/A | Loading/empty/error/forbidden/responsive |
| Security | `TC-SEC-05..06` relevant | Safe errors, owner guards | Display safe messages only |

---

## 3. Backend QA Checklist

### 3.1 Messaging

- [x] Learner with active enrollment can send message to course instructor.
- [x] Learner with completed enrollment can send message to course instructor.
- [x] Learner without enrollment cannot send message.
- [x] Instructor owning course can send message to enrolled learner.
- [x] Instructor cannot send message to learner outside owned course.
- [x] Message content trim/min/max validated.
- [x] Conversation query only returns messages for the actor/partner/course.
- [x] `getMyConversations` groups by course + partner and shows latest message.
- [x] Receiver can mark read.
- [x] Sender cannot mark read.
- [x] Unread count decreases after mark read.
- [x] New message creates receiver notification.

### 3.2 Tickets

- [x] Authenticated user can create ticket.
- [x] Guest cannot create ticket.
- [x] New ticket defaults `status=open`, `priority=medium`.
- [x] Subject min 10 and max 200 validated.
- [x] Description min 20 validated.
- [x] User can list only own tickets.
- [x] User cannot view another user's ticket.
- [x] Admin can list all tickets with filters.
- [x] Admin can assign ticket to admin user.
- [x] Assign sets `status=in_progress`.
- [x] Resolve requires assigned ticket and `in_progress`.
- [x] Resolve sets `resolved_at`.
- [x] Close requires `resolved`.
- [x] Closed ticket is final.
- [x] Ticket actions call audit service.
- [x] Ticket actions create notification for owner.

### 3.3 Notifications

- [x] Notification created with `is_read=false`.
- [x] Notification has `expires_at` target for 90-day retention.
- [x] User lists only own notifications.
- [x] List sorted newest first.
- [x] Unread count returns only current user count.
- [x] Mark one read sets `is_read=true` and `read_at`.
- [x] Mark one read is idempotent.
- [x] Mark all read updates current user only.
- [x] User cannot mark another user's notification.

---

## 4. Frontend QA Checklist

### 4.1 Messaging UI

- [x] `/learn/messages` requires learner auth.
- [x] `/instructor/messages` requires instructor auth.
- [x] Empty inbox state renders cleanly.
- [x] Conversation list shows partner, course, preview, unread count.
- [x] Message thread renders sender/receiver messages in stable layout.
- [x] Composer prevents empty send.
- [x] Composer prevents >2000 chars.
- [x] Send success clears composer and updates/refetches thread.
- [x] Send error keeps typed text.
- [x] Forbidden response renders safe 403 state.
- [x] Mobile layout does not overlap text/buttons. Responsive CSS implemented and component coverage passed; live browser visual smoke remains optional after Atlas access is available.

### 4.2 Notification UI

- [x] Topbar badge shows unread notification count.
- [x] Badge failure does not break app shell.
- [x] `/notifications` renders unread/read visual states.
- [x] Mark one read updates row.
- [x] Mark all read updates badge/list.
- [x] Empty notification state renders.
- [x] Pagination/load more works if implemented. MVP uses first-page pagination only.

### 4.3 Ticket UI

- [x] `/support/new` and `/instructor/support/new` require auth.
- [x] Ticket form validates subject/description/category.
- [x] Ticket form warns not to include password/token.
- [x] Create success routes to `/support/my`.
- [x] `/support/my` shows empty/list states.
- [x] `/admin/tickets` requires admin role.
- [x] Admin ticket table filters by status/priority/category.
- [x] Admin detail shows correct action by ticket status.
- [x] Assign/resolve/close confirm dialog appears.
- [x] Closed ticket is read-only.

---

## 5. Security Checklist

| Risk | Required evidence |
| ---- | ----------------- |
| Cross-user notification leak | Negative test user A cannot read/mark user B notification |
| Cross-user ticket leak | Negative test user A cannot read user B ticket |
| Cross-course message leak | Negative test wrong course/partner blocked |
| Admin overreach on private messages | No admin query for arbitrary messages in Sprint 5 |
| Secret in ticket | UI warning present; backend validation/safe logs if implemented |
| Internal errors | GraphQL error includes requestId and safe message only |
| CORS regression | Apollo Sandbox/local frontend origins still allowed as before |

---

## 6. DevOps / Execution Checklist

### 6.1 Before coding

- [x] Confirm MongoDB cloud/dev connection works. Backend live check passed on `localhost:4000`; GraphQL `serverInfo` returned successfully.
- [x] Confirm seed/test users: learner, instructor, admin. `seed:sprint5` script exists and is documented; live seed not run here to avoid writing duplicate cloud data.
- [x] Confirm at least one published course with active enrollment. Covered by automated fixtures and `seed:sprint5` smoke fixture design.
- [x] Confirm no pending broken tests from previous sprint.

### 6.2 During coding

- [x] Add model indexes in code.
- [x] Keep migrations/seeding idempotent. Sprint 5 smoke seed uses upsert for users, course, enrollment, message, ticket and notification records.
- [x] Do not introduce new env variables unless necessary.
- [x] Use existing logging/requestId/error helper.
- [x] Avoid leaking message/ticket content into logs.
- [x] Update generated/imported GraphQL operation files if project uses codegen. No codegen pipeline in current frontend; operations added manually.

### 6.3 Closeout commands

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

Latest frontend automated evidence on 2026-06-30:

| Command | Result |
| ------- | ------ |
| `npm run lint` | PASS |
| `npm test` | PASS - 11 files, 46 tests |
| `npm run build` | PASS with existing Vite chunk-size warning |

Latest backend automated evidence on 2026-06-30:

| Command | Result |
| ------- | ------ |
| `npm run lint` | PASS |
| `npm test` | PASS - 8 files, 50 tests |
| `npm run build` | PASS |

MongoDB Cloud smoke evidence on 2026-06-30:

| Check | Result | Notes |
| ----- | ------ | ----- |
| Backend port `4000` | PASS | `Test-NetConnection localhost:4000` succeeded |
| Frontend port `5173` | PASS | `Test-NetConnection localhost:5173` succeeded |
| GraphQL `serverInfo` | PASS | `microlearning-api` responded in development mode |
| Learner live smoke | PASS | Login + conversations + tickets + notification count query passed |
| Instructor live smoke | PASS | Login + conversations + unread message count + notifications passed |
| Admin live smoke | PASS | Login + ticket queue + notification count query passed |

Manual smoke:

```text
1. Start backend.
2. Start frontend.
3. Login learner/instructor/admin.
4. Run Apollo examples in `03-Database-GraphQL-API-Plan.md`.
5. Run UI smoke in `06-Sprint-5-Manual-Smoke-Guide.md`.
6. Record result in `Sprint Report.md`.
```

---

## 7. Regression Checklist From Sprint 0-4

- [x] Auth login/session still works.
- [x] Profile route still works.
- [x] Catalog course list/detail still works.
- [x] Instructor course/section/lesson authoring still works.
- [x] Publish rule still works.
- [x] Free enroll still works.
- [x] Mock paid checkout still works.
- [x] Learner dashboard still works.
- [x] Lesson player/progress still works.
- [x] Course completion still works.

---

## 8. Deferred Risks To Track

| Risk | Why not Sprint 5 | Next target |
| ---- | ---------------- | ----------- |
| Realtime chat | Roadmap marks realtime messaging P2 | P2 |
| Full audit viewer | Sprint 6 admin/audit | Sprint 6 |
| Support staff role | MVP has admin only | Future RBAC |
| Message report/moderation queue | Needs report model and policy | P1/Future |
| File attachments | Upload security hardening Sprint 7 | Sprint 7 |
| Notification purge job evidence | If no job runner exists, record `expires_at` now and purge job later | Sprint 7/8 |
| Route-level lazy loading | Existing Vite warning from Sprint 4 | Sprint 7 hardening |
