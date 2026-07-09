# Sprint 5 Overview - Messaging, Support Tickets & Notifications

---

## 1. Sprint Goal

Sprint 5 bien he thong tu "hoc duoc course" thanh "hoc co ho tro". Sau Sprint 4, learner da enroll, thanh toan mo phong va hoc duoc lesson. Sprint 5 them ba lop:

1. **Messaging:** learner va instructor trao doi truc tiep trong pham vi course.
2. **Support ticket:** user tao ticket, admin xu ly lifecycle toi thieu.
3. **Notifications:** in-app notification center, unread badge va mark read.

Scope nay bam theo roadmap: `Sprint 5 | Messaging/support | Conversation APIs/UI, ticket lifecycle, validation, notification count`.

---

## 2. BA Traceability

| Area | BA reference | Sprint 5 coverage |
| ---- | ------------ | ----------------- |
| Messaging FR | `FR-045..FR-048` | Send message, conversation history, mark read, unread count |
| Messaging BR | `BR-MSG-01..BR-MSG-06` | Course relationship guard, 1-2000 chars, receiver-only mark read |
| Ticket FR | `FR-049..FR-054` | Create ticket, my tickets, admin queue, assign, resolve, close |
| Ticket BR | `BR-TICKET-01..BR-TICKET-09` | Auth-only ticket, open/medium default, admin-only state, no secret warning |
| Notification FR | `FR-055..FR-058` | Auto notifications, list, mark one/all read, badge count |
| Notification BR | `BR-NOTIF-01..BR-NOTIF-07` | System-created only, owner-only access, unread default, 90-day purge target |
| User flows | Flow 05, 06, 11 | Messaging, support ticket, notification |
| Screens | `SCR-LRN-07..09`, `SCR-INS-10..11`, `SCR-ADM-06..07`, `SCR-CMN-05` | Inbox, support, admin tickets, notifications |
| Tests | `TC-MSG-01..06`, `TC-TICKET-01..06`, `TC-NOTIF-01..06` | Backend and frontend acceptance gates |

---

## 3. Actor Scope

| Actor | Can do in Sprint 5 | Cannot do in Sprint 5 |
| ----- | ------------------ | --------------------- |
| Learner | Message course instructor after active/completed enrollment, read/reply, create ticket, view own tickets, read notifications | Message random user, read other tickets/notifications, change ticket status |
| Instructor | Message enrolled learners in owned course, create support ticket, view notifications | Message learner outside owned course, read unrelated course messages |
| Admin | View ticket queue, assign to admin, resolve, close, receive ticket notifications | Browse private messages without audited reason, full user/course/audit dashboard |
| System | Create notification for message/ticket/course complete where event exists, maintain unread counts/read state | Send email/push, create user-facing notification manually from UI |

---

## 4. Sprint Inputs From Sprint 4

| Sprint 4 input | How Sprint 5 uses it |
| -------------- | -------------------- |
| Active/completed enrollment | Required guard for learner -> instructor messaging |
| Course ownership | Required guard for instructor -> learner messaging |
| Course completion event | Can create `course_complete` notification if event hook exists |
| Learner dashboard | Entry point for messages, tickets, notifications |
| Existing notification stub | Replace/extend noop service with persisted notification service |
| Existing audit noop service | Use for ticket assignment/resolve/close side effects; UI audit remains Sprint 6 |

---

## 5. In Scope

### Backend

- Add `Message`, `SupportTicket`, `Notification` Mongoose models.
- Implement `MessageService`.
- Implement `TicketService`.
- Implement persisted `NotificationService`.
- Wire GraphQL schema/resolvers for Sprint 5 APIs.
- Add authorization guards for message/ticket/notification ownership.
- Add indexes defined in BA.
- Add tests for success, validation, authorization and state transitions.
- Add seed/dev fixtures for learner-instructor conversation, tickets and notifications.

### Frontend

- Add GraphQL fragments/queries/mutations for messages, tickets and notifications.
- Add learner inbox screen `/learn/messages`.
- Add instructor messages screen `/instructor/messages`.
- Add notification center `/notifications` and topbar badge.
- Add create ticket screen `/support/new` and `/instructor/support/new`.
- Add my tickets screen `/support/my`.
- Add admin ticket queue `/admin/tickets` and ticket detail `/admin/tickets/:ticketId`.
- Add loading, empty, error, forbidden and validation states.
- Add route/component tests with mocked GraphQL.

### QA/DevOps

- Update `.env.example` only if new config is actually needed.
- Run backend lint/test/build.
- Run frontend lint/test/build.
- Manual smoke using Apollo Sandbox and UI.
- Record evidence in `Sprint Report.md`.

---

## 6. Out Of Scope

| Item | Target |
| ---- | ------ |
| GraphQL subscription/realtime chat | P2 |
| Message report/moderation queue | P1/Future |
| Ticket comments/internal notes | Future unless BA contract expands |
| Support staff role | Future RBAC |
| Full Admin dashboard/users/courses/audit UI | Sprint 6 |
| Upload attachments for message/ticket | Sprint 7/hardening |
| Email/push notification delivery | Production expansion |
| Notification preference settings | P1 engagement/notification settings |

---

## 7. Definition Of Ready

| Item | Ready criteria |
| ---- | -------------- |
| Sprint 4 backend stable | Enrollment/progress tests pass |
| Course relationship data exists | At least one published course, active enrollment, instructor owner |
| Auth roles available | Learner, instructor, admin test accounts available |
| API contract understood | Use existing BA names exactly: `sendMessage`, `getConversation`, `getMyConversations`, `markMessageRead`, ticket APIs, notification APIs |
| UI routes available | App shell and role guards from previous sprints are working |
| Test fixtures planned | Conversation, unread/read message, open/in_progress/resolved/closed ticket, unread/read notification |

---

## 8. Definition Of Done

| Gate | Criteria |
| ---- | -------- |
| Messaging | Learner/instructor can send and view course-scoped messages; unauthorized actor blocked |
| Ticket | User can create/view own ticket; admin can assign/resolve/close with valid state transitions |
| Notification | Message/ticket events create notification; list/read/count work owner-only |
| Validation | Message content, ticket subject/description/category, ObjectId and pagination validation pass |
| Security | No cross-user ticket/notification/message leakage; error code is stable |
| Frontend | Required screens have loading/empty/error/forbidden/success states |
| Tests | Backend and frontend tests cover `TC-MSG-*`, `TC-TICKET-*`, `TC-NOTIF-*` critical paths |
| Evidence | Lint/test/build result and manual smoke result recorded in `Sprint Report.md` |

---

## 9. Recommended Implementation Order

1. Backend models and indexes.
2. Notification service persistence.
3. Message service and GraphQL resolvers.
4. Ticket service and GraphQL resolvers.
5. Backend integration tests.
6. Frontend GraphQL operations and types.
7. Shared UI components for status badges, unread badges, empty/error states.
8. Messaging screens.
9. Notification center and topbar count.
10. Support ticket screens.
11. Admin ticket queue/detail.
12. Frontend route/component tests.
13. Smoke and closeout.

---

## 10. Sprint Demo Script

1. Login as learner.
2. Open enrolled course or learner dashboard.
3. Open `/learn/messages`.
4. Send message to instructor for enrolled course.
5. Login as instructor.
6. Open `/instructor/messages`, see unread badge, reply.
7. Login as learner again, see notification and unread message count.
8. Mark message read.
9. Create support ticket from `/support/new`.
10. Login as admin, open `/admin/tickets`.
11. Assign ticket, resolve, close.
12. Login as ticket owner, verify ticket status and notification center.

