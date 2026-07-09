# Sprint 5 Task Board - Messaging, Support Tickets & Notifications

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
| BE-S5-01 | P0 | Create `Message` model and indexes | Sprint 4 course/enrollment data | Fields/indexes match BA model | Done |
| BE-S5-02 | P0 | Create `SupportTicket` model and indexes | User model | Defaults open/medium, indexes match BA | Done |
| BE-S5-03 | P0 | Create `Notification` model and indexes | User model | unread default, expires_at target | Done |
| BE-S5-04 | P0 | Add message validation | BE-S5-01 | content 1-2000, ObjectId validated | Done |
| BE-S5-05 | P0 | Add ticket validation | BE-S5-02 | subject/description/category rules enforced | Done |
| BE-S5-06 | P0 | Implement persisted NotificationService | BE-S5-03 | create/list/count/read/all read pass tests | Done |
| BE-S5-07 | P0 | Implement MessageService relationship guards | BE-S5-01, BE-S5-04 | learner/instructor allowed cases pass, forbidden cases blocked | Done |
| BE-S5-08 | P0 | Implement message GraphQL resolvers | BE-S5-07 | `sendMessage`, conversation APIs and unread count work | Done |
| BE-S5-09 | P0 | Implement TicketService lifecycle | BE-S5-02, BE-S5-05, BE-S5-06 | create/my/admin/assign/resolve/close pass tests | Done |
| BE-S5-10 | P0 | Implement ticket GraphQL resolvers | BE-S5-09 | API contract works in automated GraphQL tests | Done |
| BE-S5-11 | P0 | Implement notification GraphQL resolvers | BE-S5-06 | notification list/count/read APIs work | Done |
| BE-S5-12 | P1 | Add audit service calls for ticket actions | Existing audit service | assign/resolve/close call audit service | Done |
| BE-S5-13 | P1 | Add seed fixtures | BE-S5-01..11 | Smoke data exists for learner/instructor/admin | Done |
| BE-S5-14 | P0 | Backend tests | BE-S5-01..12 | `TC-MSG-*`, `TC-TICKET-*`, `TC-NOTIF-*` critical tests pass | Done |
| BE-S5-15 | P0 | Backend closeout evidence | BE-S5-14 | lint/test/build pass and report updated | Done |

---

## 3. Frontend Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| FE-S5-01 | P0 | Add GraphQL fragments for message/ticket/notification | Backend schema stable | Fragments compile and reuse existing user/course fragments | Done |
| FE-S5-02 | P0 | Add GraphQL queries/mutations | FE-S5-01 | All Sprint 5 operations available | Done |
| FE-S5-03 | P0 | Implement messaging components | FE-S5-02 | list/thread/composer states render | Done |
| FE-S5-04 | P0 | Implement learner inbox route | FE-S5-03 | `/learn/messages` works with guard and states | Done |
| FE-S5-05 | P0 | Implement instructor messages route | FE-S5-03 | `/instructor/messages` works with guard and states | Done |
| FE-S5-06 | P0 | Implement notification badge/list | FE-S5-02 | badge/list/read/all read work with mocks | Done |
| FE-S5-07 | P0 | Implement notification route | FE-S5-06 | `/notifications` works with states | Done |
| FE-S5-08 | P0 | Implement ticket form/list components | FE-S5-02 | validation/empty/list states render | Done |
| FE-S5-09 | P0 | Implement user support routes | FE-S5-08 | `/support/new`, `/support/my`, instructor create ticket route work | Done |
| FE-S5-10 | P0 | Implement admin ticket queue/detail | FE-S5-08 | `/admin/tickets`, `/admin/tickets/:ticketId` work with status actions | Done |
| FE-S5-11 | P1 | Add nav links and unread badges | FE-S5-04..10 | learner/instructor/admin nav exposes correct entries | Done |
| FE-S5-12 | P0 | Frontend tests | FE-S5-03..11 | route/component tests pass | Done |
| FE-S5-13 | P0 | Frontend closeout evidence | FE-S5-12 | lint/test/build pass and report updated | Done |

---

## 4. Database / API Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| API-S5-01 | P0 | Verify schema contract against BA | None | No naming drift from BA | Done |
| API-S5-02 | P0 | Add Apollo examples | API-S5-01 | Examples in `03` work with seeded data | Done |
| API-S5-03 | P0 | Verify message indexes | BE-S5-01 | Conversation/unread queries use indexes | Done |
| API-S5-04 | P0 | Verify ticket indexes | BE-S5-02 | Admin queue/my ticket query indexed | Done |
| API-S5-05 | P0 | Verify notification indexes | BE-S5-03 | list/count/read query indexed | Done |
| API-S5-06 | P1 | Document invalid state errors | BE-S5-09 | Error code behavior recorded in report | Done |

---

## 5. QA / DevOps Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| QA-S5-01 | P0 | Backend lint/test/build | BE-S5-14 | All pass | Done |
| QA-S5-02 | P0 | Frontend lint/test/build | FE-S5-12 | All pass | Done |
| QA-S5-03 | P0 | Apollo smoke messaging | BE-S5-08 | send/list/read/count pass | Done |
| QA-S5-04 | P0 | Apollo smoke ticket | BE-S5-10 | create/assign/resolve/close pass | Done |
| QA-S5-05 | P0 | Apollo smoke notification | BE-S5-11 | list/count/read/all read pass | Done |
| QA-S5-06 | P0 | UI smoke | FE-S5-04..10 | Automated component/route smoke passed; live browser smoke user-confirmed after Atlas access was fixed | Done |
| QA-S5-07 | P1 | Regression smoke Sprint 0-4 | QA-S5-01..06 | Critical prior flows still pass | Done |
| QA-S5-08 | P1 | Live manual cloud smoke | QA-S5-01..07 | Backend/frontend online; live GraphQL smoke passed for learner/instructor/admin; user confirmed manual smoke success | Done |
| OPS-S5-01 | P1 | Update report/evidence | QA-S5-01..07 | `Sprint Report.md` completed | Done |
| OPS-S5-02 | P1 | Handoff Sprint 6 notes | OPS-S5-01 | Admin/audit gaps recorded | Done |

---

## 6. Daily Execution Order

### Day 1 - Backend foundation

1. Create models and validation.
2. Add NotificationService persistence.
3. Add initial tests for notification list/read/count.

### Day 2 - Messaging backend

1. Implement MessageService.
2. Wire GraphQL.
3. Add message integration tests.

### Day 3 - Ticket backend

1. Implement TicketService.
2. Wire GraphQL.
3. Add ticket integration tests.

### Day 4 - Frontend messaging/notification

1. Add GraphQL client operations.
2. Implement inbox components/routes.
3. Implement notification badge/center.

### Day 5 - Frontend ticket/admin and QA

1. Implement ticket screens.
2. Implement admin ticket queue/detail.
3. Run lint/test/build.
4. Run manual smoke.
5. Fill `Sprint Report.md`.

---

## 7. Exit Checklist

- [x] All P0 backend tasks Done.
- [x] All P0 frontend tasks Done.
- [x] All P0 QA tasks Done.
- [x] Live manual smoke guide executed. Automated smoke is complete; live cloud smoke passed after MongoDB Atlas access was fixed.
- [x] Deferred items recorded.
- [x] Sprint 6 handoff notes recorded.
