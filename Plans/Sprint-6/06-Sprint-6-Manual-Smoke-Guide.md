# Sprint 6 Manual Smoke Guide - Admin Management & Audit

---

## 1. Purpose

Use this guide after Sprint 6 backend and frontend code is implemented. It verifies admin users, courses, tickets, audit logs and dashboard behavior against BA.

---

## 2. Prerequisites

### 2.1 Services

Backend:

```powershell
cd Backend
npm run dev
```

Frontend:

```powershell
cd Frontend
npm run dev
```

Expected:

- Backend GraphQL: `http://localhost:4000/graphql`
- Frontend: `http://localhost:5173`

### 2.2 Data

Required accounts:

| Actor | Purpose |
| ----- | ------- |
| Admin A | Main admin smoke account |
| Admin B | Ticket assignee and last-admin protection tests |
| Learner | Role/status update target |
| Instructor | Course owner |

Required data:

- At least one draft course.
- At least one published course.
- At least one support ticket.
- At least one audit log after an admin mutation.

If `seed:sprint6` exists:

```powershell
cd Backend
npm run seed:sprint6
```

---

## 3. Apollo Smoke

### 3.1 Login Admin

Run the login mutation from `03-Database-GraphQL-API-Plan.md`, then set:

```json
{
  "Authorization": "Bearer REPLACE_ACCESS_TOKEN"
}
```

### 3.2 Server Sanity

```json
{
  "operationName": "ServerInfo",
  "query": "query ServerInfo { serverInfo { name environment requestId time } }"
}
```

Expected:

- Response status 200.
- `name` is `microlearning-api`.

### 3.3 Dashboard

Run `AdminDashboard` example.

Expected:

- `users.total` >= 1.
- `courses.total` exists.
- `tickets.total` exists.
- `audit.recent_logs` returns array.

### 3.4 User List

Run `GetAllUsers` with:

```json
{
  "filter": { "role": "learner", "is_active": true },
  "pagination": { "page": 1, "limit": 10 }
}
```

Expected:

- Only learner role users are returned.
- Pagination fields are present.
- No password/token fields appear.

### 3.5 User Role Update

Pick a learner test user and run `UpdateUserRole`.

Expected:

- Roles update in response.
- Query `GetAuditLogs` with `action=user.role_update` returns a new audit record.

Restore role if needed after test.

### 3.6 User Lock/Unlock

Run `ToggleUserActive` for non-admin test user:

1. Set `isActive=false`.
2. Set `isActive=true`.

Expected:

- User status changes.
- Audit logs exist for `user.lock` and `user.unlock`.

Negative test:

- Run lock mutation against current admin user.
- Expected error: `BAD_USER_INPUT` or `CONFLICT` depending on implementation, never success.

### 3.7 Admin Courses

Run `GetAllCoursesAdmin` with status filters:

- `draft`
- `published`
- `archived`

Expected:

- Admin can see non-public courses.
- Public `getPublishedCourses` still shows only published courses.

### 3.8 Course Stats

Run `GetCourseStats` for a known course.

Expected:

- Stats fields return numbers.
- Admin can view any course stats.

### 3.9 Archive Course

Run `ArchiveCourse` with reason.

Expected:

- Course status becomes `archived`.
- Audit log `course.archive` is created.

Negative test:

- Run archive as admin without reason.
- Expected: `BAD_USER_INPUT`.

### 3.10 Audit Logs

Run `GetAuditLogs` with filters:

- `action=user.role_update`
- `action=course.archive`
- `target_type=user`
- date range if implemented in UI/API

Expected:

- Filters work.
- Metadata is returned.
- No edit/delete mutation is available.

### 3.11 Non-Admin Forbidden

Login as learner and call:

- `getAllUsers`
- `getAdminDashboardSummary`
- `getAuditLogs`
- `getAllCoursesAdmin`

Expected:

- All return `FORBIDDEN`.

---

## 4. UI Smoke

### 4.1 Admin Dashboard

1. Login admin in frontend.
2. Open `/admin`.
3. Verify KPI cards.
4. Click links to Users, Courses, Tickets, Audit.

Expected:

- Dashboard loads without redirecting to ticket page.
- KPI values do not overlap or overflow.

### 4.2 Users

1. Open `/admin/users`.
2. Search by email.
3. Filter role `learner`.
4. Filter inactive/active status.
5. Open a user detail.
6. Update roles with confirmation.
7. Lock/unlock a non-admin test user.

Expected:

- Table updates/refetches.
- Validation and errors are readable.
- Self-lock action is blocked.

### 4.3 Courses

1. Open `/admin/courses`.
2. Filter by status.
3. Open course detail.
4. Open archive dialog.
5. Try empty reason.
6. Enter valid reason and archive.

Expected:

- Empty reason blocked.
- Success state updates course status.

### 4.4 Tickets

1. Open `/admin/tickets`.
2. Open a ticket detail.
3. Select active admin assignee.
4. Assign ticket.
5. Resolve/close if ticket state allows.

Expected:

- Selector contains active admins.
- Existing Sprint 5 lifecycle still works.

### 4.5 Audit Logs

1. Open `/admin/audit-logs`.
2. Filter by action.
3. Open metadata drawer.

Expected:

- Audit rows render.
- Metadata is readable and read-only.
- Long JSON does not break layout.

### 4.6 Non-Admin UI Guard

1. Logout admin.
2. Login learner.
3. Open `/admin`.

Expected:

- Learner cannot view admin page.
- App redirects or shows forbidden state according to existing guard behavior.

---

## 5. Troubleshooting

| Symptom | Likely cause | Check |
| ------- | ------------ | ----- |
| `Failed to fetch` in frontend | Backend not running, wrong API URL, CORS | Check backend port 4000 and frontend env |
| Apollo `FORBIDDEN` for admin | Token belongs to non-admin or stale account | Login again and inspect `me.roles` |
| Empty user/course list | No seed/demo data | Run seed scripts or create data through UI |
| Audit list empty | No audited mutation executed yet | Update role, lock user, archive course or assign ticket |
| Self-lock succeeds | Critical bug | Stop closeout and fix backend rule |
| Last admin can be removed | Critical bug | Stop closeout and fix backend rule |

---

## 6. Evidence To Record

Update `Sprint Report.md` with:

- Backend lint/test/build result.
- Frontend lint/test/build result.
- Apollo smoke result.
- UI smoke result.
- Any deferred items and reason.
- Any bugs found and fixed.

