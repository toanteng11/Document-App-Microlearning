# Sprint 6 Database, GraphQL & API Plan

> Closeout status 2026-07-01: Database/API contract implemented and verified by automated backend tests. `npm run seed:sprint6` connected to MongoDB Atlas and completed successfully. Manual Apollo Sandbox execution is documented but deferred to local operator smoke.

---

## 1. Objective

Make Sprint 6 contract code-ready by defining:

- Database additions and index usage.
- GraphQL types, inputs, queries and mutations.
- Resolver/service mapping.
- Authorization and error behavior.
- Apollo manual test examples.

---

## 2. Database

### 2.1 New Collection: `audit_logs`

Purpose: append-only evidence for security, admin and destructive actions.

| Field | Type | Required | Notes |
| ----- | ---- | -------- | ----- |
| `_id` | ObjectId | Yes | Mongo generated |
| `actor_id` | ObjectId | No | Ref `users`; null for system |
| `action` | String | Yes | Stable action name |
| `target_type` | String | Yes | `user`, `course`, `support_ticket`, `system`, etc. |
| `target_id` | String/ObjectId | No | Target resource id |
| `request_id` | String | No | From context |
| `ip` | String | No | Request IP when available |
| `user_agent` | String | No | Request user agent when available |
| `metadata` | JSON/Mixed | No | Non-secret context |
| `created_at` | Date | Yes | Default now |

Indexes:

| Index | Purpose |
| ----- | ------- |
| `{ actor_id: 1, created_at: -1 }` | actor filter |
| `{ action: 1, created_at: -1 }` | action filter |
| `{ target_type: 1, target_id: 1, created_at: -1 }` | target history |
| `{ request_id: 1 }` | incident trace |
| `{ created_at: -1 }` | default audit viewer |

Retention: keep at least 1 year. Retention/archive job is outside Sprint 6.

### 2.2 Existing Collections Used

| Collection | Sprint 6 usage | Existing index support |
| ---------- | -------------- | ---------------------- |
| `users` | admin list/filter/role/status | `roles`, `is_active`, `created_at`, unique `email` |
| `courses` | admin all-course list/filter | `status/category/level/created_at`, `instructor_id/status/updated_at`, text index |
| `support_tickets` | dashboard KPI and assignee selector workflow | status/priority/assigned indexes from Sprint 5 |
| `enrollments` | optional course stats | existing enrollment indexes from Sprint 4 |

### 2.3 Optional Seed

If manual smoke lacks data, add `seed:sprint6`:

- One admin active account.
- One additional active admin for assignee selector.
- One learner active account.
- One locked user for status filter.
- One instructor with draft/published course.
- One open ticket and one in-progress ticket.
- A few audit logs created by calling audit service or by performing admin mutations.

Seed must be idempotent by email/title/subject markers.

---

## 3. GraphQL Schema Additions

### 3.1 Types

```graphql
type UserListResult {
  users: [User!]!
  pagination: PaginationInfo!
}

type CourseStats {
  course_id: ID!
  enrollment_count: Int!
  active_count: Int!
  completed_count: Int!
  average_progress_percent: Float!
  lesson_count: Int!
  total_duration_min: Int!
}

type AuditLog {
  _id: ID!
  actor: User
  actor_id: ID
  action: String!
  target_type: String!
  target_id: ID
  request_id: String
  ip: String
  user_agent: String
  metadata: JSON
  created_at: Date!
}

type AuditLogListResult {
  logs: [AuditLog!]!
  pagination: PaginationInfo!
}

type AdminUserSummary {
  total: Int!
  active: Int!
  inactive: Int!
  admin_count: Int!
  instructor_count: Int!
  learner_count: Int!
}

type AdminCourseSummary {
  total: Int!
  draft: Int!
  published: Int!
  archived: Int!
  free: Int!
  paid: Int!
}

type AdminTicketSummary {
  total: Int!
  open: Int!
  in_progress: Int!
  resolved: Int!
  closed: Int!
  urgent: Int!
}

type AdminAuditSummary {
  total_24h: Int!
  recent_logs: [AuditLog!]!
}

type AdminDashboardSummary {
  users: AdminUserSummary!
  courses: AdminCourseSummary!
  tickets: AdminTicketSummary!
  audit: AdminAuditSummary!
}
```

### 3.2 Inputs

```graphql
input AdminUserFilterInput {
  search: String
  role: Role
  is_active: Boolean
}

input AdminCourseFilterInput {
  search: String
  status: CourseStatus
  category: CourseCategory
  level: CourseLevel
  instructorId: ID
}

input AuditLogFilterInput {
  actorId: ID
  action: String
  target_type: String
  target_id: ID
  date_from: Date
  date_to: Date
}
```

### 3.3 Queries

```graphql
type Query {
  getAdminDashboardSummary: AdminDashboardSummary!

  getAllUsers(filter: AdminUserFilterInput, pagination: PaginationInput): UserListResult!
  getUserById(id: ID!): User

  getAllCoursesAdmin(filter: AdminCourseFilterInput, pagination: PaginationInput): CourseListResult!
  getCourseStats(courseId: ID!): CourseStats!

  getAuditLogs(filter: AuditLogFilterInput, pagination: PaginationInput): AuditLogListResult!
  getAuditLogById(id: ID!): AuditLog
}
```

### 3.4 Mutations

```graphql
type Mutation {
  updateUserRole(userId: ID!, roles: [Role!]!): User!
  toggleUserActive(userId: ID!, isActive: Boolean!): User!
  archiveCourse(id: ID!, reason: String): Course!
}
```

Note: `archiveCourse` already exists. Sprint 6 must wire `reason` from resolver into service because current resolver ignores it.

---

## 4. Resolver Map

| Resolver | Service method | Notes |
| -------- | -------------- | ----- |
| `Query.getAdminDashboardSummary` | `AdminDashboardService.getSummary` | Admin-only |
| `Query.getAllUsers` | `AdminUserService.getAllUsers` | Admin-only, filter/pagination |
| `Query.getUserById` | `AdminUserService.getUserById` | Admin-only |
| `Mutation.updateUserRole` | `AdminUserService.updateUserRoles` | Admin-only, CSRF in cookie mode, audit |
| `Mutation.toggleUserActive` | `AdminUserService.toggleUserActive` | Admin-only, CSRF in cookie mode, audit |
| `Query.getAllCoursesAdmin` | `CourseService.getAllCoursesAdmin` | Admin-only |
| `Query.getCourseStats` | `CourseService.getCourseStats` | Owner instructor or admin |
| `Mutation.archiveCourse` | `CourseService.archiveCourse` | Owner/admin, admin reason required, audit |
| `Query.getAuditLogs` | `AuditService.getAuditLogs` | Admin-only, read-only |
| `Query.getAuditLogById` | `AuditService.getAuditLogById` | Admin-only, read-only |
| `AuditLog.actor` | `UserModel.findById(actor_id)` | Nullable |

---

## 5. Authorization & Error Contract

| Case | Expected code |
| ---- | ------------- |
| Guest calls admin API | `UNAUTHENTICATED` |
| Learner/Instructor calls admin API | `FORBIDDEN` |
| Invalid ObjectId/filter/date | `BAD_USER_INPUT` |
| User/course/audit not found | `NOT_FOUND` |
| Empty roles | `BAD_USER_INPUT` |
| Self-lock | `BAD_USER_INPUT` or `CONFLICT`; choose one and keep tests stable |
| Removing last admin | `CONFLICT` |
| Locking last active admin | `CONFLICT` |
| Admin archive course without reason | `BAD_USER_INPUT` |
| Re-archive archived course | `CONFLICT` |
| Audit update/delete attempt | No GraphQL API exists |

Use existing shared error helpers. Tests should assert `extensions.code`.

---

## 6. Apollo Manual Test Examples

### 6.1 Login As Admin

```json
{
  "operationName": "Login",
  "query": "mutation Login($email: String!, $password: String!) { login(email: $email, password: $password) { accessToken user { _id full_name email roles is_active } } }",
  "variables": {
    "email": "admin.sprint6@example.test",
    "password": "Sprint6Admin!123"
  }
}
```

Then set Apollo Sandbox header:

```json
{
  "Authorization": "Bearer REPLACE_ACCESS_TOKEN"
}
```

### 6.2 Dashboard Summary

```json
{
  "operationName": "AdminDashboard",
  "query": "query AdminDashboard { getAdminDashboardSummary { users { total active inactive admin_count instructor_count learner_count } courses { total draft published archived free paid } tickets { total open in_progress resolved closed urgent } audit { total_24h recent_logs { _id action target_type target_id created_at actor { _id full_name email } } } } }"
}
```

### 6.3 List Users

```json
{
  "operationName": "GetAllUsers",
  "query": "query GetAllUsers($filter: AdminUserFilterInput, $pagination: PaginationInput) { getAllUsers(filter: $filter, pagination: $pagination) { users { _id full_name email roles is_active created_at updated_at } pagination { total page limit totalPages hasNextPage hasPrevPage } } }",
  "variables": {
    "filter": { "role": "learner", "is_active": true },
    "pagination": { "page": 1, "limit": 20 }
  }
}
```

### 6.4 Get User Detail

```json
{
  "operationName": "GetUserById",
  "query": "query GetUserById($id: ID!) { getUserById(id: $id) { _id full_name email roles is_active created_at updated_at } }",
  "variables": {
    "id": "REPLACE_USER_ID"
  }
}
```

### 6.5 Update User Role

```json
{
  "operationName": "UpdateUserRole",
  "query": "mutation UpdateUserRole($userId: ID!, $roles: [Role!]!) { updateUserRole(userId: $userId, roles: $roles) { _id full_name email roles is_active updated_at } }",
  "variables": {
    "userId": "REPLACE_USER_ID",
    "roles": ["learner", "instructor"]
  }
}
```

### 6.6 Toggle User Active

```json
{
  "operationName": "ToggleUserActive",
  "query": "mutation ToggleUserActive($userId: ID!, $isActive: Boolean!) { toggleUserActive(userId: $userId, isActive: $isActive) { _id email is_active updated_at } }",
  "variables": {
    "userId": "REPLACE_USER_ID",
    "isActive": false
  }
}
```

### 6.7 List Admin Courses

```json
{
  "operationName": "GetAllCoursesAdmin",
  "query": "query GetAllCoursesAdmin($filter: AdminCourseFilterInput, $pagination: PaginationInput) { getAllCoursesAdmin(filter: $filter, pagination: $pagination) { courses { _id title status category level price total_lessons enrollment_count instructor { _id full_name email } updated_at } pagination { total page limit totalPages hasNextPage hasPrevPage } } }",
  "variables": {
    "filter": { "status": "published" },
    "pagination": { "page": 1, "limit": 20 }
  }
}
```

### 6.8 Course Stats

```json
{
  "operationName": "GetCourseStats",
  "query": "query GetCourseStats($courseId: ID!) { getCourseStats(courseId: $courseId) { course_id enrollment_count active_count completed_count average_progress_percent lesson_count total_duration_min } }",
  "variables": {
    "courseId": "REPLACE_COURSE_ID"
  }
}
```

### 6.9 Archive Course With Reason

```json
{
  "operationName": "ArchiveCourse",
  "query": "mutation ArchiveCourse($id: ID!, $reason: String!) { archiveCourse(id: $id, reason: $reason) { _id title status updated_at } }",
  "variables": {
    "id": "REPLACE_COURSE_ID",
    "reason": "Course content is outdated and must be hidden from catalog."
  }
}
```

### 6.10 Audit Logs

```json
{
  "operationName": "GetAuditLogs",
  "query": "query GetAuditLogs($filter: AuditLogFilterInput, $pagination: PaginationInput) { getAuditLogs(filter: $filter, pagination: $pagination) { logs { _id action target_type target_id request_id metadata created_at actor { _id full_name email } } pagination { total page limit totalPages hasNextPage hasPrevPage } } }",
  "variables": {
    "filter": { "action": "user.role_update" },
    "pagination": { "page": 1, "limit": 20 }
  }
}
```

```json
{
  "operationName": "GetAuditLogById",
  "query": "query GetAuditLogById($id: ID!) { getAuditLogById(id: $id) { _id action target_type target_id request_id ip user_agent metadata created_at actor { _id full_name email } } }",
  "variables": {
    "id": "REPLACE_AUDIT_LOG_ID"
  }
}
```

---

## 7. API Acceptance Checklist

- [x] Schema exposes all Sprint 6 types/inputs/queries/mutations.
- [x] Operation names match BA where BA defines names.
- [x] `archiveCourse` resolver forwards `reason`.
- [x] Admin APIs require admin role.
- [x] User role/status mutations write audit.
- [x] Admin course archive writes audit.
- [x] Ticket lifecycle audit side effects persist after noop replacement.
- [x] Audit APIs are read-only.
- [x] Pagination shape matches existing `PaginationInfo`.
- [x] Apollo examples have seeded data available via `seed:sprint6`; live Sandbox execution is deferred to manual smoke.
