# Sprint 8 UAT & Release Smoke Guide

---

## 1. Purpose

Use this guide to run UAT and release smoke for the Microlearning App after Sprint 8 implementation. The output feeds `07-Production-Evidence-Pack.md` and `08-Go-No-Go-Decision-Template.md`.

---

## 2. Prerequisites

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

Recommended before UAT:

```powershell
cd Backend
npm run seed:uat
```

`seed:uat` is implemented and idempotent. It should be run only against a dev/staging UAT database. In production it is blocked unless `ALLOW_UAT_SEED=true`.

---

## 3. UAT Account Matrix

| Actor | Email | Purpose | Prepared |
| ----- | ----- | ------- | -------- |
| Admin | `admin.sprint8@example.test` | Admin dashboard/users/courses/tickets/audit | Ready via `seed:uat` |
| Instructor | `instructor.sprint8@example.test` | Course authoring/upload/publish/message | Ready via `seed:uat` |
| Learner | `learner.sprint8@example.test` | Catalog/enroll/learning/message/ticket/notification | Ready via `seed:uat` |
| Locked user | `locked.learner.sprint8@example.test` | Auth negative test | Ready via `seed:uat` |

Do not store passwords in this file. Use secure local notes or env-managed test credentials.

---

## 4. Guest/Auth UAT

| Step | Expected |
| ---- | -------- |
| Register learner | New learner created; no password hash exposed |
| Login learner/instructor/admin | Correct dashboard/route access |
| Logout | Session cleared; protected routes redirect |
| Forgot/reset password | Safe message; reset token flow works or mock evidence recorded |
| Locked user login | Rejected with safe error |

---

## 5. Learner UAT

1. Open catalog.
2. Search/filter course.
3. Open course detail.
4. Enroll free course.
5. Open paid course and complete mock payment session.
6. Open learner dashboard.
7. Learn video lesson and verify resume/progress.
8. Complete lesson/course.
9. Learn flashcard/article lesson.
10. Send message to instructor.
11. Create support ticket.
12. Open notification center and mark read.

Record pass/fail and bug IDs.

---

## 6. Instructor UAT

1. Login instructor.
2. Create draft course.
3. Upload course thumbnail.
4. Create sections.
5. Create video lesson and upload video/thumbnail.
6. Create flashcard/article lesson.
7. Reorder section/lesson.
8. Publish course.
9. Verify published course appears in catalog.
10. Open instructor messages/stats.
11. Confirm instructor cannot edit another instructor course.

---

## 7. Admin UAT

1. Login admin.
2. Open dashboard.
3. Search/filter users.
4. Change user role if allowed by BA rules.
5. Lock/unlock user.
6. Search/filter courses.
7. Archive a course with reason.
8. Manage support ticket lifecycle.
9. Open audit log and verify actions are read-only.
10. Verify learner/instructor cannot access admin routes/API.

---

## 8. Security Smoke

| Smoke | Expected |
| ----- | -------- |
| Anonymous protected GraphQL mutation | Rejected |
| Learner calls instructor/admin operation | Rejected |
| Cookie mutation without CSRF when enabled | Rejected |
| Bearer-token Apollo/manual smoke | Works without CSRF header |
| Deep/complex GraphQL query | Rejected |
| Rate limit threshold | Rejected with safe error |
| Production-like error | No stack trace exposed |

---

## 9. Ops / Release Smoke

Backend:

```powershell
cd Backend
npm run release:check
npm run schema:export
npm run db:index-report -- artifacts/database/index-report.json
npm run build
node dist/server.js
```

Check:

- `GET /health`
- `GET /ready`
- `GET /metrics`
- GraphQL `serverInfo`

Optional structured smoke after the backend server is running:

```powershell
cd Backend
$env:RELEASE_SMOKE_BASE_URL="http://localhost:4000"
npm run smoke:release
```

Frontend:

```powershell
cd Frontend
npm run build
npm run preview
```

Check:

- Root page returns 200.
- Login route loads.
- One lazy learner route loads.
- One lazy instructor route loads.
- One lazy admin route loads.

Jobs:

```powershell
cd Backend
npm run job:cleanup:uploads -- --mode=dry-run
npm run job:audit-retention -- --mode=dry-run
```

---

## 10. Backup / Restore Smoke

| Step | Expected |
| ---- | -------- |
| Confirm latest backup snapshot | Timestamp within RPO |
| Restore to isolated DB | Restore succeeds without touching production |
| Run smoke queries | users/courses/enrollments/progress/audit/upload_assets found |
| Record RTO/RPO | Durations captured |
| Destroy/lock restore env | No accidental data exposure |

If restore cannot be executed, record exact blocker, owner and provider steps.

---

## 11. Evidence To Capture

- Test command outputs.
- UAT pass/fail table.
- Bug triage table.
- Release version/commit SHA.
- Schema artifact path.
- Database/index report.
- Backup/restore report.
- Smoke result.
- Go/No-Go decision.
