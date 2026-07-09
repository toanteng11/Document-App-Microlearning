# Sprint 5 Manual Smoke Guide

---

## 1. Purpose

Use this guide after backend/frontend Sprint 5 implementation to verify the critical user journeys manually.

Required accounts:

| Actor | Requirement |
| ----- | ----------- |
| Learner | Has active or completed enrollment in a published course |
| Instructor | Owns that published course |
| Admin | Has admin role |

Required data:

- One published course.
- One active enrollment between learner and course.
- Backend running on `http://localhost:4000/graphql`.
- Frontend running on its dev URL.

Environment prerequisite:

- MongoDB Atlas Network Access must allow the machine running backend.
- Initial Codex runner smoke on 2026-06-30 was blocked by Atlas IP whitelist; the user later fixed access and live smoke passed.

Optional seed before smoke:

```powershell
cd Backend
npm run seed:sprint5
```

Seed accounts:

| Actor | Email | Password |
| ----- | ----- | -------- |
| Learner | `learner.sprint5@example.test` | `Sprint5Pass123` |
| Instructor | `instructor.sprint5@example.test` | `Sprint5Pass123` |
| Admin | `admin.sprint5@example.test` | `Sprint5Pass123` |

The Sprint 5 seed is idempotent and upserts users, course, enrollment, message, ticket and notification smoke records.

Execution result on 2026-06-30:

| Check | Result |
| ----- | ------ |
| Backend `localhost:4000` | PASS |
| Frontend `localhost:5173` | PASS |
| GraphQL `serverInfo` | PASS |
| Learner smoke query | PASS |
| Instructor smoke query | PASS |
| Admin smoke query | PASS |
| Browser manual smoke | PASS user-confirmed |

---

## 2. Backend Apollo Smoke

### 2.1 Messaging flow

1. Login as learner.
2. Run `SendMessage` from `03-Database-GraphQL-API-Plan.md`.
3. Verify response contains message id, sender, receiver, course and `is_read=false`.
4. Run `GetMyConversations`.
5. Verify conversation appears with correct partner/course.
6. Login as instructor.
7. Run `GetUnreadMessageCount`.
8. Verify count is at least 1.
9. Run `GetConversation`.
10. Run `MarkMessageRead` on learner message.
11. Run `GetUnreadMessageCount` again.
12. Verify count decreased.

Negative checks:

- Learner without enrollment sends message: expect `FORBIDDEN`.
- Sender marks own message read: expect `FORBIDDEN`.
- Instructor sends to learner outside owned course: expect `FORBIDDEN`.

### 2.2 Ticket flow

1. Login as learner or instructor.
2. Run `CreateSupportTicket`.
3. Verify `status=open`, `priority=medium`.
4. Run `getMyTickets`.
5. Verify ticket appears.
6. Login as admin.
7. Run `GetAllTickets` with `status=open`.
8. Run `AssignTicket`.
9. Verify `status=in_progress`.
10. Run `ResolveTicket`.
11. Verify `status=resolved` and `resolved_at` exists.
12. Run `CloseTicket`.
13. Verify `status=closed`.

Negative checks:

- Guest creates ticket: expect `UNAUTHENTICATED`.
- Ticket owner resolves own ticket: expect `FORBIDDEN`.
- Resolve ticket before assign: expect `BAD_USER_INPUT` or `CONFLICT`.
- Close open ticket: expect `CONFLICT` or `BAD_USER_INPUT`.

### 2.3 Notification flow

1. Login as receiver of a new message.
2. Run `GetMyNotifications`.
3. Verify message notification exists.
4. Run `getUnreadNotificationCount`.
5. Verify count is greater than 0.
6. Run `markNotificationRead` on one notification.
7. Verify `is_read=true` and `read_at` exists.
8. Run `markAllNotificationsRead`.
9. Verify count returns 0.

Negative checks:

- User A marks User B notification: expect `FORBIDDEN` or `NOT_FOUND`.

---

## 3. Frontend UI Smoke

### 3.1 Learner messaging

1. Open frontend and login as learner.
2. Open `/learn/messages`.
3. Verify inbox page loads.
4. Select an existing conversation or send a new message if UI supports course context.
5. Send a valid message.
6. Verify composer clears and message appears.
7. Try empty message.
8. Verify inline validation appears.

### 3.2 Instructor messaging

1. Login as instructor.
2. Open `/instructor/messages`.
3. Verify unread conversation from learner appears.
4. Open thread and reply.
5. Verify unread indicator updates after read/refetch.

### 3.3 Notification center

1. Login as learner or instructor.
2. Verify topbar notification badge appears if unread exists.
3. Open `/notifications`.
4. Mark one notification read.
5. Mark all read.
6. Verify empty/read states remain stable.

### 3.4 User support ticket

1. Login as learner.
2. Open `/support/new`.
3. Submit too-short subject/description.
4. Verify field validation.
5. Submit valid ticket.
6. Verify redirect to `/support/my`.
7. Verify ticket appears with status badge.

### 3.5 Admin ticket workflow

1. Login as admin.
2. Open `/admin/tickets`.
3. Filter by `open`.
4. Open ticket detail.
5. Assign ticket.
6. Resolve ticket.
7. Close ticket.
8. Verify closed ticket is read-only.

---

## 4. Regression Smoke

After Sprint 5 screens pass, verify prior critical flows:

- Login/logout still works.
- Course catalog/detail still works.
- Instructor course/lesson management still works.
- Free enroll still works.
- Mock paid payment still works.
- Learner dashboard/progress/player still works.

---

## 5. Evidence Template

Copy this table into `Sprint Report.md` after execution:

| Flow | Status | Notes |
| ---- | ------ | ----- |
| Learner sends message | PASS/FAIL | |
| Instructor reads/replies | PASS/FAIL | |
| Message unread count | PASS/FAIL | |
| Create support ticket | PASS/FAIL | |
| Admin assign ticket | PASS/FAIL | |
| Admin resolve ticket | PASS/FAIL | |
| Admin close ticket | PASS/FAIL | |
| Notification list/count/read | PASS/FAIL | |
| Frontend messaging UI | PASS/FAIL | |
| Frontend support UI | PASS/FAIL | |
| Frontend notification UI | PASS/FAIL | |
| Sprint 0-4 regression | PASS/FAIL | |
