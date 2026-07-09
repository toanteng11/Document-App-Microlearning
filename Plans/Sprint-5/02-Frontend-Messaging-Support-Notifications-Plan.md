# Sprint 5 Frontend Plan - Messaging, Support Tickets & Notifications

---

## 1. Objective

Build the user-facing screens for Sprint 5 communication flow:

- Learner and Instructor inbox.
- Support ticket create/history/admin queue.
- Notification center and unread badges.

The UI should be direct, role-aware, and operational. Avoid marketing-style layout; these are work screens that users scan repeatedly.

---

## 2. Existing Frontend Context

| Existing piece | Status before Sprint 5 | Sprint 5 action |
| -------------- | ---------------------- | --------------- |
| `Frontend/src/features/messaging/README.md` | Placeholder exists | Add messaging components/hooks |
| `Frontend/src/features/tickets/README.md` | Placeholder exists | Add ticket components/hooks |
| `Frontend/src/features/notifications/README.md` | Placeholder exists | Add notification center/badge |
| `Frontend/src/features/admin/README.md` | Placeholder exists | Add minimal admin ticket screens only |
| GraphQL client | Existing Apollo setup | Add operations/fragments |
| App/role guards | Existing from prior sprints | Reuse for learner/instructor/admin routes |
| Design system/components | Existing Button/Form/Input/card/table patterns | Reuse and keep layout stable |

---

## 3. Routes To Implement

| Screen ID | Route | Layout | Guard | Primary APIs |
| --------- | ----- | ------ | ----- | ------------ |
| `SCR-LRN-07` | `/learn/messages` | LearnerLayout | learner | `getMyConversations`, `getConversation`, `sendMessage`, `markMessageRead` |
| `SCR-INS-10` | `/instructor/messages` | InstructorLayout | instructor | same messaging APIs |
| `SCR-CMN-05` | `/notifications` | AppLayout | authRequired | `getMyNotifications`, `markNotificationRead`, `markAllNotificationsRead` |
| `SCR-LRN-08` | `/support/new` | AppLayout | authRequired | `createSupportTicket` |
| `SCR-LRN-09` | `/support/my` | AppLayout | authRequired | `getMyTickets`, `getTicketById` if detail route exists |
| `SCR-INS-11` | `/instructor/support/new` | InstructorLayout | instructor | `createSupportTicket` |
| `SCR-ADM-06` | `/admin/tickets` | AdminLayout | admin | `getAllTickets` |
| `SCR-ADM-07` | `/admin/tickets/:ticketId` | AdminLayout | admin | `getTicketById`, `assignTicket`, `resolveTicket`, `closeTicket` |

If AdminLayout is not implemented yet, create the minimum route shell required for ticket queue/detail and keep full admin dashboard for Sprint 6.

---

## 4. Frontend Deliverables

| ID | Deliverable | Description |
| -- | ----------- | ----------- |
| FE-S5-01 | GraphQL fragments | Message, conversation, ticket, notification fragments |
| FE-S5-02 | GraphQL operations | Queries/mutations for Sprint 5 API |
| FE-S5-03 | Messaging components | Conversation list, thread, composer, unread badge |
| FE-S5-04 | Notification components | Notification badge, list, mark read/all read controls |
| FE-S5-05 | Ticket components | Ticket form, ticket list, status badge, admin workflow controls |
| FE-S5-06 | Learner/instructor routes | Inbox and support routes |
| FE-S5-07 | Admin ticket routes | Queue/detail with filters and state actions |
| FE-S5-08 | Tests | Route/component tests for success, validation, empty, forbidden |

---

## 5. GraphQL Client Structure

Recommended files:

```text
Frontend/src/graphql/fragments/message.ts
Frontend/src/graphql/fragments/ticket.ts
Frontend/src/graphql/fragments/notification.ts
Frontend/src/graphql/queries/messages.ts
Frontend/src/graphql/queries/tickets.ts
Frontend/src/graphql/queries/notifications.ts
Frontend/src/graphql/mutations/messages.ts
Frontend/src/graphql/mutations/tickets.ts
Frontend/src/graphql/mutations/notifications.ts
```

Recommended feature folders:

```text
Frontend/src/features/messaging/
  components/ConversationList.tsx
  components/MessageThread.tsx
  components/MessageComposer.tsx
  messaging.types.ts
  messaging.validation.ts

Frontend/src/features/tickets/
  components/TicketForm.tsx
  components/TicketList.tsx
  components/TicketStatusBadge.tsx
  components/TicketWorkflowActions.tsx
  ticket.types.ts
  ticket.validation.ts

Frontend/src/features/notifications/
  components/NotificationBadge.tsx
  components/NotificationList.tsx
  notification.types.ts
```

---

## 6. Screen Design

### 6.1 Messaging Inbox

Layout:

```text
------------------------------------------------------------
Topbar: title, unread count, course filter if needed
------------------------------------------------------------
Left pane: conversation list
  - partner name
  - course title
  - last message preview
  - unread badge
  - last sent time
Right pane: message thread
  - course context header
  - message bubbles/list
  - read/unread status
  - composer
------------------------------------------------------------
```

States:

| State | UX requirement |
| ----- | -------------- |
| Loading | Skeleton list and thread placeholder |
| Empty list | Explain no conversation yet and link to enrolled course/my courses when learner |
| Empty thread | Select a conversation prompt or course context |
| Validation error | Inline error below composer |
| Forbidden | Page-level 403 with safe copy |
| Send success | Append/refetch thread, clear composer |
| Send fail | Keep typed content, show retry/error |

Composer rules:

- Trim content before sending.
- Disable send if empty or >2000 chars.
- Show live character count near limit.
- Use Enter/Ctrl+Enter behavior only if already established in app; otherwise use explicit Send button.

Polling/refetch:

- MVP can use manual refetch or interval polling.
- Do not implement WebSocket/subscription in Sprint 5.

### 6.2 Notification Center

Layout:

```text
Header: Notifications, unread count, Mark all read
Filter: All / Unread
List: icon/type, title, body, created time, unread marker
Pagination/load more
```

Rules:

- User sees only own notifications.
- Mark read updates row state without losing scroll position.
- Mark all read sets badge to 0.
- No delete button in MVP.
- Notification link routes by `ref_type` when route exists:
  - `message`: `/learn/messages` or `/instructor/messages` based on role
  - `support_ticket`: `/support/my` for owner, `/admin/tickets/:id` for admin
  - `course/enrollment`: existing learner course/progress route when available

### 6.3 Create Ticket

Fields:

| Field | UI component | Rule |
| ----- | ------------ | ---- |
| `category` | Select/segmented menu | technical, billing, content, account, other |
| `subject` | Text input | 10-200 chars |
| `description` | Textarea | min 20 chars |

Required copy:

- Show warning: do not include password, token or private payment/bank data.

Success behavior:

- After create, route to `/support/my`.
- Show success toast or inline banner.

### 6.4 My Tickets

Layout:

```text
Header: My support tickets, New ticket button
Filter: Status/category if useful
Ticket list/table:
  subject, category, status, priority, updated_at
Detail drawer/route:
  description, status, assigned_to, resolved_at, created_at
```

States:

- Empty state with CTA create ticket.
- Loading skeleton.
- Error retry.

### 6.5 Admin Ticket Queue

Layout:

```text
Dense table:
  subject, requester, category, priority, status, assigned_to, created_at
Filters:
  status, priority, category, assignee
Actions:
  open detail
```

Admin detail actions:

| Current status | Allowed UI action |
| -------------- | ----------------- |
| `open` | Assign admin |
| `in_progress` | Resolve |
| `resolved` | Close |
| `closed` | Read-only |

Use confirmation dialog for assign/resolve/close because BA marks ticket actions as audit-worthy.

---

## 7. Navigation Updates

| Layout | Add/update nav |
| ------ | -------------- |
| AppLayout topbar | Notification badge and link `/notifications` |
| Learner nav | Messages, Support tickets |
| Instructor nav | Messages, Support |
| Admin nav | Tickets; full users/courses/audit remains Sprint 6 |

Badge sources:

- Message badge: `getUnreadMessageCount` for learner/instructor nav.
- Notification badge: `getUnreadNotificationCount` for all authenticated users.

Avoid blocking whole app if badge query fails; show 0 or hide badge and keep route usable.

---

## 8. Frontend Validation

| Form | Client validation | Server mapping |
| ---- | ----------------- | -------------- |
| Message composer | trim required, max 2000 | Show field-level error for `content` |
| Ticket form subject | min 10, max 200 | Show field-level error for `subject` |
| Ticket form description | min 20 | Show field-level error for `description` |
| Ticket category | enum required | Show select error |
| Admin assign | assignee required | Show inline select error |

All validation messages should be Vietnamese, specific and short.

---

## 9. Frontend Tests

### Messaging

- Renders empty inbox.
- Renders conversation list and selected thread.
- Send button disabled for empty message.
- Overlong message shows validation.
- Successful send calls mutation and clears composer.
- Mark read/refetch lowers unread badge.
- Forbidden state shown for API `FORBIDDEN`.

### Notifications

- Renders unread/read rows.
- Mark one read updates row.
- Mark all read updates count.
- Empty notification state shown.
- Network error shows retry state.

### Tickets

- Ticket form validates short subject/description.
- Create ticket success routes to `/support/my`.
- My tickets empty/list state.
- Admin ticket queue filters render.
- Admin detail shows correct action by status.
- Closed ticket is read-only.

### Responsive/a11y

- 320px viewport no text overlap.
- Table can scroll horizontally on mobile.
- Keyboard can focus conversation list, composer, notification actions, admin actions.
- Buttons have accessible labels.

---

## 10. Frontend Execution Checklist

- [x] Add GraphQL fragments.
- [x] Add GraphQL queries.
- [x] Add GraphQL mutations.
- [x] Add messaging types/validation.
- [x] Add ticket types/validation.
- [x] Add notification types.
- [x] Implement `ConversationList`.
- [x] Implement `MessageThread`.
- [x] Implement `MessageComposer`.
- [x] Implement `NotificationBadge`.
- [x] Implement `NotificationList`.
- [x] Implement `TicketForm`.
- [x] Implement `TicketList`.
- [x] Implement `TicketStatusBadge`.
- [x] Implement `TicketWorkflowActions`.
- [x] Add routes.
- [x] Add nav links and badges.
- [x] Add loading/empty/error/forbidden states.
- [x] Add route/component tests.
- [x] Run `npm run lint`.
- [x] Run `npm test`.
- [x] Run `npm run build`.
- [x] Record evidence in `Sprint Report.md`.
