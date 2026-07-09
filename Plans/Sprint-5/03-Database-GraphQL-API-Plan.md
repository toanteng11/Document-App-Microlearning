# Sprint 5 Database, GraphQL & API Plan

---

## 1. Objective

Make Sprint 5 contract code-ready by defining:

- Collections and indexes.
- GraphQL types, queries and mutations.
- Resolver/service mapping.
- Apollo manual test examples.
- Authorization and error behavior.

---

## 2. Collections

### 2.1 `messages`

Purpose: direct messages between Learner and Instructor in one course context.

| Field | Type | Required | Notes |
| ----- | ---- | -------- | ----- |
| `_id` | ObjectId | Yes | Mongo generated |
| `sender_id` | ObjectId | Yes | ref `users` |
| `receiver_id` | ObjectId | Yes | ref `users` |
| `course_id` | ObjectId | Yes | ref `courses` |
| `content` | String | Yes | trim, 1-2000 chars |
| `is_read` | Boolean | Yes | default false |
| `moderation_status` | String | Yes | visible/hidden/flagged, default visible |
| `deleted_at` | Date | No | soft hide only |
| `sent_at` | Date | Yes | default now |

Indexes:

| Index | Purpose |
| ----- | ------- |
| `{ course_id: 1, sender_id: 1, receiver_id: 1, sent_at: -1 }` | Conversation query |
| `{ receiver_id: 1, is_read: 1, sent_at: -1 }` | Unread count and inbox |
| `{ course_id: 1, sent_at: -1 }` | Course-scoped moderation/support lookup |

Derived conversation key:

```text
course_id + sorted(sender_id, receiver_id)
```

No `conversations` collection in Sprint 5.

### 2.2 `support_tickets`

Purpose: support requests from authenticated users to Admin.

| Field | Type | Required | Notes |
| ----- | ---- | -------- | ----- |
| `_id` | ObjectId | Yes | Mongo generated |
| `created_by` | ObjectId | Yes | ref `users` |
| `subject` | String | Yes | min 10, max 200 |
| `description` | String | Yes | min 20 |
| `category` | String | Yes | technical/billing/content/account/other |
| `status` | String | Yes | open/in_progress/resolved/closed |
| `priority` | String | Yes | low/medium/high/urgent, default medium |
| `assigned_to` | ObjectId | No | ref admin user |
| `resolved_at` | Date | No | set on resolved |
| `created_at` | Date | Yes | timestamps |
| `updated_at` | Date | Yes | timestamps |

Indexes:

| Index | Purpose |
| ----- | ------- |
| `{ created_by: 1, created_at: -1 }` | My tickets |
| `{ status: 1, priority: 1, created_at: -1 }` | Admin queue |
| `{ assigned_to: 1, status: 1, updated_at: -1 }` | Assigned ticket filter |

### 2.3 `notifications`

Purpose: in-app notification records for each user.

| Field | Type | Required | Notes |
| ----- | ---- | -------- | ----- |
| `_id` | ObjectId | Yes | Mongo generated |
| `user_id` | ObjectId | Yes | ref `users` |
| `type` | String | Yes | enrollment/message/ticket_update/course_complete/system |
| `title` | String | Yes | max 150 |
| `body` | String | Yes | max 1000 |
| `ref_id` | ObjectId | No | related resource |
| `ref_type` | String | No | course/lesson/enrollment/message/support_ticket/user/system |
| `is_read` | Boolean | Yes | default false |
| `read_at` | Date | No | set when read |
| `expires_at` | Date | No | created_at + 90 days |
| `created_at` | Date | Yes | default now |

Indexes:

| Index | Purpose |
| ----- | ------- |
| `{ user_id: 1, is_read: 1, created_at: -1 }` | Notification center and unread count |
| `{ user_id: 1, created_at: -1 }` | My notifications |
| `{ expires_at: 1 }` | TTL/purge job |

---

## 3. GraphQL Schema

Use the BA contract already defined in `GraphQL-Schema-Final.md`.

### 3.1 Enums

```graphql
enum TicketStatus { open in_progress resolved closed }
enum TicketPriority { low medium high urgent }
enum TicketCategory { technical billing content account other }
enum NotificationType { enrollment message ticket_update course_complete system }
enum MessageModerationStatus { visible hidden flagged }
```

### 3.2 Types

```graphql
type Message {
  _id: ID!
  sender: User!
  receiver: User!
  course: Course!
  content: String!
  is_read: Boolean!
  moderation_status: MessageModerationStatus!
  deleted_at: Date
  sent_at: Date!
}

type Conversation {
  partner: User!
  course: Course!
  last_message: Message!
  unread_count: Int!
}

type SupportTicket {
  _id: ID!
  created_by: User!
  subject: String!
  description: String!
  category: TicketCategory!
  status: TicketStatus!
  priority: TicketPriority!
  assigned_to: User
  resolved_at: Date
  created_at: Date!
  updated_at: Date!
}

type Notification {
  _id: ID!
  user: User!
  type: NotificationType!
  title: String!
  body: String!
  ref_id: ID
  ref_type: String
  is_read: Boolean!
  read_at: Date
  created_at: Date!
}
```

### 3.3 Inputs and results

```graphql
input CreateSupportTicketInput {
  subject: String!
  description: String!
  category: TicketCategory!
}

input TicketFilterInput {
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  assigned_to: ID
}

type MessageListResult {
  messages: [Message!]!
  pagination: PaginationInfo!
}

type SupportTicketListResult {
  tickets: [SupportTicket!]!
  pagination: PaginationInfo!
}

type NotificationListResult {
  notifications: [Notification!]!
  pagination: PaginationInfo!
}
```

### 3.4 Queries

```graphql
type Query {
  getConversation(partnerId: ID!, courseId: ID!, pagination: PaginationInput): MessageListResult!
  getMyConversations: [Conversation!]!
  getUnreadMessageCount: Int!

  getMyTickets(pagination: PaginationInput): SupportTicketListResult!
  getTicketById(id: ID!): SupportTicket
  getAllTickets(filter: TicketFilterInput, pagination: PaginationInput): SupportTicketListResult!

  getMyNotifications(pagination: PaginationInput): NotificationListResult!
  getUnreadNotificationCount: Int!
}
```

### 3.5 Mutations

```graphql
type Mutation {
  sendMessage(receiverId: ID!, courseId: ID!, content: String!): Message!
  markMessageRead(messageId: ID!): Message!

  createSupportTicket(input: CreateSupportTicketInput!): SupportTicket!
  assignTicket(ticketId: ID!, assignedTo: ID!): SupportTicket!
  resolveTicket(ticketId: ID!): SupportTicket!
  closeTicket(ticketId: ID!): SupportTicket!

  markNotificationRead(id: ID!): Notification!
  markAllNotificationsRead: SuccessResponse!
}
```

---

## 4. Resolver Map

| Resolver | Service method | Notes |
| -------- | -------------- | ----- |
| `Mutation.sendMessage` | `MessageService.sendMessage` | Relationship guard, create notification |
| `Query.getConversation` | `MessageService.getConversation` | Pair + course pagination |
| `Query.getMyConversations` | `MessageService.getMyConversations` | Derived conversation list |
| `Mutation.markMessageRead` | `MessageService.markMessageRead` | Receiver only |
| `Query.getUnreadMessageCount` | `MessageService.getUnreadMessageCount` | Receiver unread count |
| `Mutation.createSupportTicket` | `TicketService.createSupportTicket` | Auth only, notify admins |
| `Query.getMyTickets` | `TicketService.getMyTickets` | Owner only |
| `Query.getTicketById` | `TicketService.getTicketById` | Owner or admin |
| `Query.getAllTickets` | `TicketService.getAllTickets` | Admin only |
| `Mutation.assignTicket` | `TicketService.assignTicket` | Admin, audit, notify |
| `Mutation.resolveTicket` | `TicketService.resolveTicket` | Admin, audit, notify |
| `Mutation.closeTicket` | `TicketService.closeTicket` | Admin, audit, notify |
| `Query.getMyNotifications` | `NotificationService.getMyNotifications` | Owner only |
| `Query.getUnreadNotificationCount` | `NotificationService.getUnreadCount` | Owner only |
| `Mutation.markNotificationRead` | `NotificationService.markRead` | Owner only |
| `Mutation.markAllNotificationsRead` | `NotificationService.markAllRead` | Owner only |

---

## 5. Error Contract

| Case | Expected code |
| ---- | ------------- |
| Not logged in | `UNAUTHENTICATED` |
| Wrong role/admin-only operation | `FORBIDDEN` |
| Learner not enrolled tries to message | `FORBIDDEN` |
| Instructor does not own course | `FORBIDDEN` |
| User reads another user's ticket/notification | `FORBIDDEN` or `NOT_FOUND` |
| Invalid ObjectId/input length/enum | `BAD_USER_INPUT` |
| Ticket not found | `NOT_FOUND` |
| Invalid ticket state transition | `CONFLICT` or `BAD_USER_INPUT` |
| Closed ticket transition | `CONFLICT` |

Use existing project error helpers. Tests should assert error code, not only message.

---

## 6. Apollo Manual Test Examples

### 6.1 Send Message

```json
{
  "operationName": "SendMessage",
  "query": "mutation SendMessage($receiverId: ID!, $courseId: ID!, $content: String!) { sendMessage(receiverId: $receiverId, courseId: $courseId, content: $content) { _id content is_read sent_at sender { _id full_name } receiver { _id full_name } course { _id title } } }",
  "variables": {
    "receiverId": "REPLACE_INSTRUCTOR_ID",
    "courseId": "REPLACE_COURSE_ID",
    "content": "Em can hoi them ve bai hoc nay."
  }
}
```

### 6.2 Get My Conversations

```json
{
  "operationName": "GetMyConversations",
  "query": "query GetMyConversations { getMyConversations { partner { _id full_name email } course { _id title } last_message { _id content sent_at is_read } unread_count } }"
}
```

### 6.3 Get Conversation

```json
{
  "operationName": "GetConversation",
  "query": "query GetConversation($partnerId: ID!, $courseId: ID!, $pagination: PaginationInput) { getConversation(partnerId: $partnerId, courseId: $courseId, pagination: $pagination) { messages { _id content is_read sent_at sender { _id full_name } receiver { _id full_name } } pagination { total page limit totalPages hasNextPage hasPrevPage } } }",
  "variables": {
    "partnerId": "REPLACE_PARTNER_ID",
    "courseId": "REPLACE_COURSE_ID",
    "pagination": { "page": 1, "limit": 20 }
  }
}
```

### 6.4 Mark Message Read

```json
{
  "operationName": "MarkMessageRead",
  "query": "mutation MarkMessageRead($messageId: ID!) { markMessageRead(messageId: $messageId) { _id is_read } }",
  "variables": {
    "messageId": "REPLACE_MESSAGE_ID"
  }
}
```

### 6.5 Create Support Ticket

```json
{
  "operationName": "CreateSupportTicket",
  "query": "mutation CreateSupportTicket($input: CreateSupportTicketInput!) { createSupportTicket(input: $input) { _id subject category status priority created_at } }",
  "variables": {
    "input": {
      "subject": "Khong mo duoc video bai hoc",
      "description": "Video trong khoa hoc bi dung o man hinh loading, em da thu tai lai trang.",
      "category": "technical"
    }
  }
}
```

### 6.6 Admin Ticket Queue

```json
{
  "operationName": "GetAllTickets",
  "query": "query GetAllTickets($filter: TicketFilterInput, $pagination: PaginationInput) { getAllTickets(filter: $filter, pagination: $pagination) { tickets { _id subject category status priority created_by { _id full_name email } assigned_to { _id full_name } created_at updated_at } pagination { total page limit totalPages hasNextPage hasPrevPage } } }",
  "variables": {
    "filter": { "status": "open" },
    "pagination": { "page": 1, "limit": 20 }
  }
}
```

### 6.7 Assign Ticket

```json
{
  "operationName": "AssignTicket",
  "query": "mutation AssignTicket($ticketId: ID!, $assignedTo: ID!) { assignTicket(ticketId: $ticketId, assignedTo: $assignedTo) { _id status assigned_to { _id full_name } updated_at } }",
  "variables": {
    "ticketId": "REPLACE_TICKET_ID",
    "assignedTo": "REPLACE_ADMIN_ID"
  }
}
```

### 6.8 Resolve And Close Ticket

```json
{
  "operationName": "ResolveTicket",
  "query": "mutation ResolveTicket($ticketId: ID!) { resolveTicket(ticketId: $ticketId) { _id status resolved_at updated_at } }",
  "variables": {
    "ticketId": "REPLACE_TICKET_ID"
  }
}
```

```json
{
  "operationName": "CloseTicket",
  "query": "mutation CloseTicket($ticketId: ID!) { closeTicket(ticketId: $ticketId) { _id status updated_at } }",
  "variables": {
    "ticketId": "REPLACE_TICKET_ID"
  }
}
```

### 6.9 Notifications

```json
{
  "operationName": "GetMyNotifications",
  "query": "query GetMyNotifications($pagination: PaginationInput) { getMyNotifications(pagination: $pagination) { notifications { _id type title body ref_id ref_type is_read read_at created_at } pagination { total page limit totalPages hasNextPage hasPrevPage } } getUnreadNotificationCount }",
  "variables": {
    "pagination": { "page": 1, "limit": 20 }
  }
}
```

```json
{
  "operationName": "MarkAllNotificationsRead",
  "query": "mutation MarkAllNotificationsRead { markAllNotificationsRead { success message } }"
}
```

---

## 7. API Acceptance Checklist

- [x] Schema exposes all Sprint 5 types/enums/queries/mutations.
- [x] GraphQL operation names match BA contract.
- [x] Pagination shape matches existing `PaginationInfo`.
- [x] Message relationship guard passes positive and negative cases.
- [x] Ticket lifecycle follows allowed transitions only.
- [x] Notifications are owner-only.
- [x] Notification count updates after mark read/all read.
- [x] Tests assert error codes.
- [x] Apollo examples are documented and aligned with schema.

Automated GraphQL evidence on 2026-06-30:

| Evidence | Result |
| -------- | ------ |
| `Backend/tests/integration/graphql.test.ts` | PASS - Sprint 5 schema/query/mutation contract exposed |
| `Backend/tests/integration/messaging-tickets-notifications.test.ts` | PASS - messaging, ticket lifecycle and notification API flows |

Live Apollo execution note:

- `npm run seed:sprint5` prepares smoke users/course/enrollment/message/ticket data for MongoDB dev.
- MongoDB Atlas access was fixed by the user after the initial whitelist issue.
- Live GraphQL smoke passed for learner, instructor and admin smoke accounts on 2026-06-30.
