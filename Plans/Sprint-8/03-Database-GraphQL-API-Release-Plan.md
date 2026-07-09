# Sprint 8 Database, GraphQL & API Release Plan

---

## 1. Objective

Freeze API/schema for release candidate, verify database/index readiness, prepare backup/restore drill, and produce API evidence for UAT and Go/No-Go.

---

## 2. GraphQL Schema Freeze

| Task | Output | Acceptance |
| ---- | ------ | ---------- |
| Export schema artifact | `schema.graphql` or documented introspection artifact | Artifact generated from current code |
| Compare schema with Sprint 7 | Change list | No unintended breaking change |
| Review critical operations | Auth, course, lesson, enrollment, payment, progress, message, ticket, admin, upload link fields | Operations used by UI remain stable |
| Error code review | Error catalog/checklist | User-facing errors safe and stable |
| Production introspection policy | Config evidence | Production disables introspection or controls it |

Suggested command:

```powershell
cd Backend
npm run schema:export
```

Implemented artifact path:

```text
Backend/artifacts/graphql/schema.graphql
```

---

## 3. API Smoke Catalog

| Area | Operation/Endpoint | UAT purpose |
| ---- | ------------------ | ----------- |
| Auth | `register`, `login`, `logout`, `refreshToken`, `forgotPassword`, `resetPassword` | UAT-AUTH |
| Profile | `getMyProfile`, `updateMyProfile`, `POST /upload/avatar` | UAT-PROFILE |
| Catalog | `getPublishedCourses`, `getCourseById` | UAT-LEARNER |
| Course authoring | `createCourse`, `updateCourse`, `publishCourse` | UAT-INSTRUCTOR |
| Content | section/lesson CRUD and reorder | UAT-INSTRUCTOR |
| Enrollment/payment | `enrollCourse`, payment session mutations | UAT-LEARNER |
| Progress | lesson progress mutations/queries | UAT-LEARNER |
| Messaging/tickets | conversation/ticket operations | UAT-LEARNER/ADMIN |
| Notification | notification list/read mutations | UAT-NOTIF |
| Admin | users/courses/tickets/audit queries/mutations | UAT-ADMIN |
| Ops | `/health`, `/ready`, `/metrics`, jobs | UAT-OPS |

---

## 4. Database Verification

### 4.1 Collections To Verify

| Collection | Verification |
| ---------- | ------------ |
| users | unique email, role filters, active status |
| courses | instructor/status/category/search indexes |
| sections | course/order indexes |
| lessons | course/section/order/type indexes |
| enrollments | user/course uniqueness |
| lesson_progress | user/lesson uniqueness and course progress queries |
| payment_sessions | expiry/status indexes |
| messages | conversation/user/read indexes |
| support_tickets | status/assignee/requester indexes |
| notifications | user/read/date indexes |
| audit_logs | actor/action/entity/date indexes |
| upload_assets | Sprint 7 upload lifecycle indexes |

### 4.2 Output

Create a database release report:

| Field | Required |
| ----- | -------- |
| Environment | Yes |
| Database name | Yes, no connection string |
| Collections checked | Yes |
| Indexes expected/found | Yes |
| Missing indexes | Yes/none |
| Backup snapshot status | Yes |
| Restore drill status | Yes |

---

## 5. Backup / Restore Drill Plan

| Step | Action |
| ---- | ------ |
| 1 | Confirm latest MongoDB Atlas snapshot or provider backup |
| 2 | Restore to isolated restore/test database, never overwrite production |
| 3 | Point backend temporarily to restore DB in a safe environment |
| 4 | Run smoke queries for users/courses/enrollments/progress/audit/upload_assets |
| 5 | Record RTO/RPO observed |
| 6 | Destroy or lock restore environment after evidence is captured |

If real provider restore cannot be executed in Sprint 8, record blocker, owner and exact provider steps. This becomes a Go/No-Go risk.

---

## 6. Release API Rules

- No breaking GraphQL field removal.
- New fields must be optional unless migration/backfill is complete.
- List queries must keep pagination cap.
- Admin/destructive mutations must audit.
- Upload remains REST, not GraphQL binary.
- Mock payment stays explicitly mock; no bank/provider integration.
- Error responses must include requestId and safe message.

---

## 7. Exit Criteria

- [x] Schema artifact generated or manual equivalent documented.
- [x] API smoke catalog reviewed against UAT scenarios.
- [x] Database index report produced.
- [x] Backup/restore drill executed or blocker recorded with owner.
- [x] No unintended breaking schema change.
- [x] API evidence linked in production evidence pack.

Closeout evidence:

- Schema artifact: `Backend/artifacts/graphql/schema.graphql`.
- Index artifact: `Backend/artifacts/database/index-report.json`.
- API smoke evidence: `Plans/Sprint-8/evidence/backend-release-smoke.log`.
- Backup/restore blocker: MongoDB Atlas restore drill requires manual provider action by Ops/Project Owner before production Go.
Implemented expected-index artifact path:

```text
Backend/artifacts/database/index-report.json
```

The Sprint 8 helper reports expected Mongoose indexes without printing connection strings. A live Atlas index verification can be added later with a controlled staging connection.
