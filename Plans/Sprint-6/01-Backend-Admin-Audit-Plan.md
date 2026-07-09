# Sprint 6 Backend Plan - Admin Management & Audit

---

## 1. Objective

Implement a production-shaped admin backend for Sprint 6:

- Admin user management APIs.
- Admin course management APIs.
- Persisted audit log service and read-only audit APIs.
- Admin dashboard summary query.
- Ticket assignee selector support through admin user listing.

The backend must follow existing project style: Mongoose models, module-level services, zod validation, GraphQL resolvers, shared error helpers, `requestId` in context and tests through Vitest.

---

## 2. Files To Add Or Update

| Path | Action | Purpose |
| ---- | ------ | ------- |
| `Backend/src/models/AuditLog.model.ts` | Add | Immutable audit log collection |
| `Backend/src/services/audit.service.ts` | Update | Replace noop with DB-backed `record` |
| `Backend/src/modules/audit/audit.types.ts` | Add | Filter/pagination/result types |
| `Backend/src/modules/audit/audit.validation.ts` | Add | ObjectId, filter, date range, pagination validation |
| `Backend/src/modules/audit/audit.service.ts` | Add | Admin read-only audit queries |
| `Backend/src/modules/users/admin-user.types.ts` | Add | Admin user filter and mutation types |
| `Backend/src/modules/users/admin-user.validation.ts` | Add | Search/role/status/ObjectId/roles validation |
| `Backend/src/modules/users/admin-user.service.ts` | Add | User list/detail/role/active management |
| `Backend/src/modules/admin/admin-dashboard.service.ts` | Add | KPI summary across users/courses/tickets/audit |
| `Backend/src/modules/courses/course.types.ts` | Update | Add admin course filter and optional stats types |
| `Backend/src/modules/courses/course.validation.ts` | Update | Validate admin course filter and archive reason |
| `Backend/src/modules/courses/course.service.ts` | Update | Add `getAllCoursesAdmin`, `getCourseStats`, archive reason/audit |
| `Backend/src/graphql/typeDefs/index.ts` | Update | Add Sprint 6 types/inputs/queries/mutations |
| `Backend/src/graphql/resolvers/index.ts` | Update | Wire resolvers and field resolvers |
| `Backend/src/db/seeds/seed-sprint6-admin-smoke.ts` | Add if needed | Idempotent smoke data for admin/audit |
| `Backend/package.json` | Update if seed added | Add `seed:sprint6` script |
| `Backend/tests/integration/admin-audit.test.ts` | Add | GraphQL integration tests for Sprint 6 |

---

## 3. Audit Log Model

### 3.1 Collection

Collection name: `audit_logs`.

| Field | Type | Required | Notes |
| ----- | ---- | -------- | ----- |
| `_id` | ObjectId | Yes | Mongo generated |
| `actor_id` | ObjectId | No | Ref `users`; nullable for system events |
| `action` | String | Yes | Stable machine-readable action |
| `target_type` | String | Yes | `user`, `course`, `support_ticket`, `system`, etc. |
| `target_id` | ObjectId/String | No | Target id when available |
| `request_id` | String | No | From GraphQL context |
| `ip` | String | No | From request if available |
| `user_agent` | String | No | From request if available |
| `metadata` | Mixed/JSON object | No | Safe, non-secret details |
| `created_at` | Date | Yes | Default now |

### 3.2 Indexes

| Index | Purpose |
| ----- | ------- |
| `{ actor_id: 1, created_at: -1 }` | Filter by actor |
| `{ target_type: 1, target_id: 1, created_at: -1 }` | Target history |
| `{ action: 1, created_at: -1 }` | Action filter |
| `{ request_id: 1 }` | Incident trace |
| `{ created_at: -1 }` | Audit viewer default sort |

### 3.3 Immutability Rule

- No GraphQL mutation can create/update/delete audit logs directly.
- `AuditService.record()` is the only code path that writes audit.
- Do not expose update/delete service methods.
- Tests should verify schema has read queries but no audit write mutation.

### 3.4 Action Naming

Use stable names:

| Domain | Action |
| ------ | ------ |
| User | `user.role_update`, `user.lock`, `user.unlock` |
| Course | `course.archive` |
| Ticket | `ticket.assign`, `ticket.resolve`, `ticket.close` |
| Auth optional | `auth.login`, `auth.logout`, `auth.password_reset` if existing auth flow wants to call audit later |
| System optional | `system.seed`, `system.job` |

Metadata must not contain password, token, raw authorization header or full private message body.

---

## 4. Admin User Service

### 4.1 APIs

| GraphQL operation | Service method | Authorization |
| ----------------- | -------------- | ------------- |
| `getAllUsers(filter, pagination)` | `getAllUsersAdmin` | Admin |
| `getUserById(id)` | `getUserByIdAdmin` | Admin |
| `updateUserRole(userId, roles)` | `updateUserRolesAdmin` | Admin + CSRF for cookie mode |
| `toggleUserActive(userId, isActive)` | `toggleUserActiveAdmin` | Admin + CSRF for cookie mode |

### 4.2 Filter Contract

`AdminUserFilterInput`:

| Field | Rule |
| ----- | ---- |
| `search` | Optional, trim, max 100, matches email/full_name text-like regex |
| `role` | Optional, enum `Role` |
| `is_active` | Optional boolean |

Default sort: newest first by `created_at`.

### 4.3 Role Update Rules

| Rule | Expected behavior |
| ---- | ----------------- |
| Roles array empty | `BAD_USER_INPUT` |
| Duplicate role | Normalize to unique roles or reject; prefer normalize unique and test result |
| Invalid role | GraphQL enum prevents; validation still defensive |
| Removing own admin role when current actor is the only active admin | `CONFLICT` |
| Removing last active admin role from any account | `CONFLICT` |
| Success | Save user, return sanitized `User`, write `user.role_update` audit |

### 4.4 Active Toggle Rules

| Rule | Expected behavior |
| ---- | ----------------- |
| Admin locks self | `BAD_USER_INPUT` or `CONFLICT`, stable code asserted in tests |
| Locking last active admin | `CONFLICT` |
| Locking inactive user again | Idempotent return current user or conflict; prefer idempotent |
| Unlocking active user again | Idempotent return current user |
| Success lock | Set `is_active=false`, write `user.lock` audit |
| Success unlock | Set `is_active=true`, write `user.unlock` audit |

### 4.5 Token/Session Note

If refresh token revocation service is easy to reuse, revoke refresh tokens on role change or lock. If not, document deferred risk in report and rely on `requireActiveUser` plus access-token expiry for Sprint 6.

---

## 5. Admin Course Service

### 5.1 APIs

| GraphQL operation | Service method | Authorization |
| ----------------- | -------------- | ------------- |
| `getAllCoursesAdmin(filter, pagination)` | `getAllCoursesAdmin` | Admin |
| `getCourseStats(courseId)` | `getCourseStats` | Instructor owner or Admin |
| `archiveCourse(id, reason)` | Existing `archiveCourse` updated | Instructor owner or Admin |

### 5.2 Filter Contract

`AdminCourseFilterInput`:

| Field | Rule |
| ----- | ---- |
| `search` | Optional, trim, max 100, use existing text index |
| `status` | Optional `CourseStatus`; unlike public query, includes draft/published/archived |
| `category` | Optional `CourseCategory` |
| `level` | Optional `CourseLevel` |
| `instructorId` | Optional ObjectId, validates user id |

Default sort: `updated_at desc`, fallback `created_at desc`.

### 5.3 Archive Course Rule

| Actor | Rule |
| ----- | ---- |
| Instructor owner | Can archive own non-archived course; reason optional if existing BA screen does not require it |
| Admin | Can archive any non-archived course; reason required, trim min 10 max 500 |
| Non-owner instructor | `FORBIDDEN` |
| Archived course | Idempotent return archived course or `CONFLICT`; prefer `CONFLICT` if trying to archive again |

Audit event for admin archive:

```json
{
  "action": "course.archive",
  "targetType": "course",
  "targetId": "courseId",
  "metadata": {
    "reason": "Provided reason",
    "previousStatus": "published"
  }
}
```

### 5.4 Course Stats Minimal Contract

If `getCourseStats` is not implemented yet, implement MVP stats that can support admin detail and instructor stats:

| Field | Meaning |
| ----- | ------- |
| `course_id` | Course id |
| `enrollment_count` | From course denormalized count or enrollment count |
| `completed_count` | Count enrollments completed |
| `active_count` | Count active enrollments |
| `average_progress_percent` | Average enrollment progress |
| `lesson_count` | Course total lessons |
| `total_duration_min` | Course total duration |

Keep heavy analytics out of Sprint 6.

---

## 6. Admin Dashboard Summary

Add query: `getAdminDashboardSummary`.

Recommended service output:

| Type | Fields |
| ---- | ------ |
| `AdminUserSummary` | `total`, `active`, `inactive`, `admin_count`, `instructor_count`, `learner_count` |
| `AdminCourseSummary` | `total`, `draft`, `published`, `archived`, `paid`, `free` |
| `AdminTicketSummary` | `total`, `open`, `in_progress`, `resolved`, `closed`, `urgent` |
| `AdminAuditSummary` | `total_24h`, `recent_logs` |

Dashboard query must be admin-only and read-only. It can use `countDocuments` per collection for Sprint 6; optimize aggregation later only if needed.

---

## 7. GraphQL Resolver Notes

### 7.1 Add Imports

Add services to `Backend/src/graphql/resolvers/index.ts`:

- Admin user service methods.
- Admin course service methods.
- Admin dashboard service.
- Audit read service.

### 7.2 Field Resolvers

Add `AuditLog.actor` resolver:

- Return `UserModel.findById(actor_id)` when actor exists.
- Return `null` for system events or deleted users.

### 7.3 Context Data For Audit

When recording audit:

- `actorId`: `context.user?._id`
- `requestId`: `context.requestId`
- `ip`: `context.req.ip` or forwarded IP if project already trusts proxy
- `userAgent`: `context.req.get("user-agent")`

Keep audit recording best-effort only for non-critical observability? For Sprint 6 destructive admin operations should fail only if DB write of main mutation fails. Prefer awaiting audit write and let tests prove it writes; if audit write fails, log and continue only if explicitly documented.

---

## 8. Backend Test Plan

Create `Backend/tests/integration/admin-audit.test.ts`.

### 8.1 Admin User Tests

- Admin lists users with pagination.
- Admin filters by role.
- Admin filters by active status.
- Admin searches by email/full_name.
- Learner calling `getAllUsers` returns `FORBIDDEN`.
- Admin gets user detail.
- Admin updates user roles and audit log is created.
- Empty roles are rejected.
- Admin cannot remove own last admin role.
- Admin cannot lock self.
- Admin cannot lock last active admin.
- Admin locks/unlocks another user and audit log is created.
- Locked user cannot login or protected API rejects through `requireActiveUser` depending on auth implementation.

### 8.2 Admin Course Tests

- Admin lists draft/published/archived courses.
- Public course list still returns only published courses.
- Admin filters courses by status/category/instructor.
- Admin gets course detail even when draft/archived.
- Admin archive without reason rejected.
- Admin archive with reason succeeds and audit log is created.
- Non-admin cannot call `getAllCoursesAdmin`.

### 8.3 Audit Tests

- Ticket assign/resolve/close from Sprint 5 write audit after service replacement.
- `getAuditLogs` admin-only.
- `getAuditLogs` filters actor/action/target/date.
- `getAuditLogById` admin-only and returns metadata.
- Audit logs sorted newest first.
- No GraphQL mutation exists for updating/deleting audit logs.

### 8.4 Dashboard Tests

- Admin gets dashboard summary.
- Non-admin gets `FORBIDDEN`.
- Summary counts match seeded fixture.

---

## 9. Backend Acceptance Checklist

- [ ] `AuditLog` model exists with indexes.
- [ ] Noop audit service replaced.
- [ ] Ticket actions still pass and now persist audit.
- [ ] Admin user APIs implemented and tested.
- [ ] Admin course APIs implemented and tested.
- [ ] Dashboard summary query implemented and tested.
- [ ] Audit read APIs implemented and tested.
- [ ] Non-admin authorization tests pass.
- [ ] GraphQL schema exposes all Sprint 6 operations.
- [ ] `npm run lint`, `npm test`, `npm run build` pass in `Backend`.

