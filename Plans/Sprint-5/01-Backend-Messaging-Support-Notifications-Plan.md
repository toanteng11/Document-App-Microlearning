# Sprint 5 Backend Plan - Messaging, Support Tickets & Notifications

---

## 1. Objective

Implement backend vertical slice for:

- Course-scoped learner/instructor messaging.
- Support ticket lifecycle.
- Persisted in-app notifications.

The backend must follow BA contract names exactly so frontend and Apollo tests can rely on stable schema.

---

## 2. Existing Backend Context

| Existing piece | Status before Sprint 5 | Sprint 5 action |
| -------------- | ---------------------- | --------------- |
| `Backend/src/modules/messages/README.md` | Module placeholder exists | Add service, validation, tests |
| `Backend/src/modules/tickets/README.md` | Module placeholder exists | Add service, validation, tests |
| `Backend/src/modules/notifications/README.md` | Module placeholder exists | Add persisted service, tests |
| `Backend/src/services/notification.service.ts` | Noop notification service | Replace/extend with DB-backed implementation |
| `Backend/src/services/audit.service.ts` | Noop audit service | Keep interface, record ticket actions if audit persistence exists; otherwise no-op but service call must be present |
| Enrollment/progress/course services | Implemented in Sprint 4 | Use for relationship guards |
| GraphQL schema/resolvers | Existing modular GraphQL | Add typeDefs/resolvers for Sprint 5 |

---

## 3. Backend Deliverables

| ID | Deliverable | Description |
| -- | ----------- | ----------- |
| BE-S5-01 | Mongoose models | `Message`, `SupportTicket`, `Notification` |
| BE-S5-02 | Validation schemas | Content/ticket/category/pagination/ObjectId validation |
| BE-S5-03 | NotificationService | Persist, list, count, mark read, mark all read |
| BE-S5-04 | MessageService | Send, list conversation, list my conversations, mark read, unread count |
| BE-S5-05 | TicketService | Create, my tickets, get by id, admin queue, assign, resolve, close |
| BE-S5-06 | GraphQL schema/resolvers | Sprint 5 types, queries, mutations, field resolvers |
| BE-S5-07 | Authorization guards | Owner/admin/course relationship guards |
| BE-S5-08 | Tests | Unit/service and GraphQL integration tests |
| BE-S5-09 | Seed fixtures | Dev/test data for smoke and manual QA |

---

## 4. Data Model Tasks

### 4.1 Message Model

Fields from BA:

| Field | Type | Rule |
| ----- | ---- | ---- |
| `sender_id` | ObjectId | ref `users`, required |
| `receiver_id` | ObjectId | ref `users`, required |
| `course_id` | ObjectId | ref `courses`, required |
| `content` | String | required, trim, 1-2000 chars |
| `is_read` | Boolean | default `false` |
| `moderation_status` | String | `visible`, `hidden`, `flagged`, default `visible` |
| `deleted_at` | Date | nullable, soft hide only |
| `sent_at` | Date | default now |

Indexes:

```text
course_id + sender_id + receiver_id + sent_at
receiver_id + is_read + sent_at
course_id + sent_at desc
```

Important: Do **not** create a `conversations` collection in Sprint 5. `Conversation` is a GraphQL derived view from `messages`.

### 4.2 SupportTicket Model

Fields from BA:

| Field | Type | Rule |
| ----- | ---- | ---- |
| `created_by` | ObjectId | ref `users`, required |
| `subject` | String | trim, min 10, max 200 |
| `description` | String | trim, min 20 |
| `category` | String | `technical`, `billing`, `content`, `account`, `other` |
| `status` | String | `open`, `in_progress`, `resolved`, `closed`, default `open` |
| `priority` | String | `low`, `medium`, `high`, `urgent`, default `medium` |
| `assigned_to` | ObjectId | ref `users`, admin only in MVP |
| `resolved_at` | Date | set when resolved |
| `created_at` | Date | timestamps |
| `updated_at` | Date | timestamps |

Indexes:

```text
created_by + created_at desc
status + priority + created_at desc
assigned_to + status + updated_at desc
```

### 4.3 Notification Model

Fields from BA:

| Field | Type | Rule |
| ----- | ---- | ---- |
| `user_id` | ObjectId | ref `users`, required |
| `type` | String | `enrollment`, `message`, `ticket_update`, `course_complete`, `system` |
| `title` | String | max 150 |
| `body` | String | max 1000 |
| `ref_id` | ObjectId | nullable |
| `ref_type` | String | `course`, `lesson`, `enrollment`, `message`, `support_ticket`, `user`, `system` |
| `is_read` | Boolean | default `false` |
| `read_at` | Date | set when read |
| `expires_at` | Date | default `created_at + 90 days` |
| `created_at` | Date | default now |

Indexes:

```text
user_id + is_read + created_at desc
user_id + created_at desc
expires_at TTL or purge job target
```

---

## 5. Service Design

### 5.1 MessageService

Methods:

```text
sendMessage(receiverId, courseId, content, actor)
getConversation(partnerId, courseId, pagination, actor)
getMyConversations(actor)
markMessageRead(messageId, actor)
getUnreadMessageCount(actor)
```

Rules:

| Actor | Allowed when |
| ----- | ------------ |
| Learner | Actor has active/completed enrollment in course and receiver is course instructor |
| Instructor | Actor owns course and receiver is enrolled learner |

Implementation steps for `sendMessage`:

1. Require auth.
2. Validate `receiverId`, `courseId`, `content`.
3. Load course and receiver.
4. Validate relationship.
5. Create message with `is_read=false`, `moderation_status=visible`.
6. Create notification for receiver with `type=message`, `ref_type=message`.
7. Return message.

`getConversation`:

1. Require auth.
2. Validate actor can communicate with partner in course.
3. Query messages where `(sender=actor AND receiver=partner) OR (sender=partner AND receiver=actor)` and `course_id=courseId`.
4. Exclude `deleted_at != null` from normal UI.
5. Sort by `sent_at desc` or cursor/page order consistent with existing pagination.
6. Return `MessageListResult`.

`getMyConversations`:

1. Find messages where actor is sender or receiver.
2. Group by `(course_id, partner_id)`.
3. Return last visible message, partner, course, unread count.
4. Sort by last message time desc.

`markMessageRead`:

1. Require auth.
2. Load message.
3. Actor must be receiver.
4. If already read, return current message.
5. Set `is_read=true`.

Note: current BA `Message` type has no `read_at`; do not add field to GraphQL unless BA contract is updated.

### 5.2 TicketService

Methods:

```text
createSupportTicket(input, actor)
getMyTickets(pagination, actor)
getTicketById(id, actor)
getAllTickets(filter, pagination, admin)
assignTicket(ticketId, assignedTo, admin)
resolveTicket(ticketId, admin)
closeTicket(ticketId, admin)
```

State rules:

```text
open -> in_progress: requires assigned_to
in_progress -> resolved: requires assigned_to, sets resolved_at
resolved -> closed: final state
closed -> any: not allowed
```

Implementation steps:

`createSupportTicket`:

1. Require auth.
2. Validate subject/description/category.
3. Optionally scan for obvious secret patterns and add safe validation message if password/token-like text is found.
4. Create ticket with `status=open`, `priority=medium`.
5. Notify admins with `type=ticket_update`, `ref_type=support_ticket`.

`assignTicket`:

1. Require admin.
2. Load ticket and assignee.
3. Assignee must have `admin` role in MVP.
4. Ticket must not be `closed`.
5. Set `assigned_to`, `status=in_progress`.
6. Call audit service for `ticket.assign`.
7. Notify creator.

`resolveTicket`:

1. Require admin.
2. Ticket must be `in_progress` and have `assigned_to`.
3. Set `status=resolved`, `resolved_at=now`.
4. Call audit service for `ticket.resolve`.
5. Notify creator.

`closeTicket`:

1. Require admin.
2. Ticket must be `resolved`.
3. Set `status=closed`.
4. Call audit service for `ticket.close`.
5. Notify creator.

### 5.3 NotificationService

Methods:

```text
createNotification({ userId, type, title, body, refId, refType })
createManyNotifications(events)
getMyNotifications(pagination, actor)
getUnreadNotificationCount(actor)
markRead(id, actor)
markAllRead(actor)
```

Rules:

- Only system/backend services create notifications.
- New notification has `is_read=false`.
- `expires_at = created_at + 90 days`.
- User sees only own notifications.
- `markRead` sets `is_read=true` and `read_at=now`.
- `markAllRead` updates only current user unread notifications.

Events in Sprint 5:

| Event | Recipient | Type | Ref |
| ----- | --------- | ---- | --- |
| New message | Message receiver | `message` | message |
| Ticket created | Admin users | `ticket_update` | support_ticket |
| Ticket assigned | Ticket creator | `ticket_update` | support_ticket |
| Ticket resolved | Ticket creator | `ticket_update` | support_ticket |
| Ticket closed | Ticket creator | `ticket_update` | support_ticket |
| Course completed | Learner | `course_complete` | enrollment/course, if Sprint 4 hook exists |

---

## 6. GraphQL Tasks

Add or verify:

### Types and enums

- `Message`
- `Conversation`
- `SupportTicket`
- `Notification`
- `MessageListResult`
- `SupportTicketListResult`
- `NotificationListResult`
- `TicketStatus`
- `TicketPriority`
- `TicketCategory`
- `NotificationType`
- `MessageModerationStatus`

### Queries

```graphql
getConversation(partnerId: ID!, courseId: ID!, pagination: PaginationInput): MessageListResult!
getMyConversations: [Conversation!]!
getUnreadMessageCount: Int!
getMyTickets(pagination: PaginationInput): SupportTicketListResult!
getTicketById(id: ID!): SupportTicket
getAllTickets(filter: TicketFilterInput, pagination: PaginationInput): SupportTicketListResult!
getMyNotifications(pagination: PaginationInput): NotificationListResult!
getUnreadNotificationCount: Int!
```

### Mutations

```graphql
sendMessage(receiverId: ID!, courseId: ID!, content: String!): Message!
markMessageRead(messageId: ID!): Message!
createSupportTicket(input: CreateSupportTicketInput!): SupportTicket!
assignTicket(ticketId: ID!, assignedTo: ID!): SupportTicket!
resolveTicket(ticketId: ID!): SupportTicket!
closeTicket(ticketId: ID!): SupportTicket!
markNotificationRead(id: ID!): Notification!
markAllNotificationsRead: SuccessResponse!
```

### Field resolvers

| Parent.field | Resolver |
| ------------ | -------- |
| `Message.sender` | `userLoader.load(sender_id)` |
| `Message.receiver` | `userLoader.load(receiver_id)` |
| `Message.course` | `courseLoader.load(course_id)` |
| `Conversation.partner` | derived user |
| `Conversation.course` | course loader |
| `Conversation.last_message` | latest message |
| `SupportTicket.created_by` | user loader |
| `SupportTicket.assigned_to` | user loader nullable |
| `Notification.user` | user loader |

---

## 7. Authorization Matrix

| Operation | Learner | Instructor | Admin |
| --------- | ------- | ---------- | ----- |
| `sendMessage` | Own active/completed course enrollment only | Own course and enrolled receiver only | No direct admin messaging in MVP |
| `getConversation` | Own course conversation only | Own course conversation only | No broad private message read |
| `getMyConversations` | Own conversations | Own conversations | Not required |
| `markMessageRead` | Receiver only | Receiver only | No |
| `createSupportTicket` | Yes | Yes | Yes |
| `getMyTickets` | Own tickets | Own tickets | Own tickets |
| `getTicketById` | Own ticket | Own ticket | Any ticket |
| `getAllTickets` | No | No | Yes |
| `assignTicket` | No | No | Yes |
| `resolveTicket` | No | No | Yes |
| `closeTicket` | No | No | Yes |
| `getMyNotifications` | Own notifications | Own notifications | Own notifications |
| `markNotificationRead` | Own notification | Own notification | Own notification |

---

## 8. Validation Matrix

| Input | Rule | Error code |
| ----- | ---- | ---------- |
| `content` | trim length 1-2000 | `BAD_USER_INPUT` |
| `receiverId/courseId/messageId/ticketId` | valid ObjectId | `BAD_USER_INPUT` |
| `subject` | trim length 10-200 | `BAD_USER_INPUT` |
| `description` | trim length >= 20 | `BAD_USER_INPUT` |
| `category` | enum only | `BAD_USER_INPUT` |
| `pagination.limit` | use existing default/max | `BAD_USER_INPUT` if invalid |
| Unauthorized relationship | actor lacks course/ticket/notification access | `FORBIDDEN` or `NOT_FOUND` for privacy |
| Invalid ticket transition | wrong status path | `CONFLICT` or `BAD_USER_INPUT` per existing error convention |

---

## 9. Backend Tests

### Message tests

- `TC-MSG-01`: learner with active enrollment sends message to instructor, notification created.
- `TC-MSG-02`: learner without enrollment cannot send message.
- `TC-MSG-03`: empty/overlong content returns `BAD_USER_INPUT`.
- `TC-MSG-04`: conversation returns paginated messages sorted by time.
- `TC-MSG-05`: sender cannot mark own message read.
- `TC-MSG-06`: receiver marks read and unread count decreases.
- Instructor cannot message learner outside owned course.
- Admin cannot read arbitrary conversation through learner/instructor API.

### Ticket tests

- `TC-TICKET-01`: authenticated user creates valid ticket, default open/medium.
- `TC-TICKET-02`: short subject/description rejected.
- `TC-TICKET-03`: learner cannot assign/resolve/close ticket.
- `TC-TICKET-04`: admin assign sets assignee and in_progress, audit call made.
- `TC-TICKET-05`: resolve unassigned ticket rejected.
- `TC-TICKET-06`: closed ticket cannot reopen or transition.
- Owner can see own ticket; other user cannot.
- Admin filter by status/priority/category works.

### Notification tests

- `TC-NOTIF-01`: message/ticket events create notification for correct recipient.
- `TC-NOTIF-02`: user lists only own notifications, newest first.
- `TC-NOTIF-03`: mark one read sets `is_read` and `read_at`.
- `TC-NOTIF-04`: mark all read updates current user only.
- `TC-NOTIF-05`: user cannot mark another user's notification.
- `TC-NOTIF-06`: expiry field is set for purge policy; full purge job can be hardening if job runner not in Sprint 5.

---

## 10. Backend Execution Checklist

- [x] Add model files and export them from model index if project uses index.
- [x] Add message validation file.
- [x] Add ticket validation file.
- [x] Add notification validation/helper file if needed.
- [x] Implement `MessageService`.
- [x] Implement `TicketService`.
- [x] Implement DB-backed `NotificationService`.
- [x] Wire GraphQL typeDefs.
- [x] Wire GraphQL resolvers.
- [x] Add field resolvers with loaders or existing service lookups.
- [x] Add service tests.
- [x] Add GraphQL integration tests.
- [x] Add seed fixtures for smoke.
- [x] Run `npm run lint`.
- [x] Run `npm test`.
- [x] Run `npm run build`.
- [x] Record evidence in `Sprint Report.md`.

Backend closeout evidence on 2026-06-30:

| Command | Result |
| ------- | ------ |
| `npm run lint` | PASS |
| `npm test` | PASS, 8 test files, 50 tests |
| `npm run build` | PASS |

Seed note:

- `npm run seed:sprint5` is idempotent by upsert for smoke users, course, enrollment, message, support ticket and notification records.
- Live cloud seed/manual smoke was completed after MongoDB Atlas access was fixed.
