# Sprint 8 Backend Plan - Release Readiness, UAT Seed & Ops Hooks

---

## 1. Objective

Backend Sprint 8 focuses on release candidate safety: production config validation, repeatable UAT seed data, release metadata, smoke commands, schema/index evidence and operational runbooks.

---

## 2. Backend Workstreams

| Workstream | Output |
| ---------- | ------ |
| Release metadata | API exposes safe version/build info for smoke and logs |
| Config readiness | Command validates staging/production env posture without printing secrets |
| UAT seed | Repeatable seed creates admin/instructor/learner/course/lesson/enrollment/ticket/notification data |
| Smoke scripts | Script or documented command checks health/ready/metrics/serverInfo |
| Security release check | Verify CSRF, CORS, introspection, cookie secure, rate limits, Cloudinary env |
| Job evidence | Cleanup/audit retention dry-run included in release checklist |

---

## 3. Proposed Backend Files

| File | Action | Purpose |
| ---- | ------ | ------- |
| `src/config/release.ts` | Add | Read release version/SHA/build time safely |
| `src/modules/ops/release-readiness.service.ts` | Add | Validate env posture and collect non-secret readiness status |
| `src/modules/ops/release-readiness.types.ts` | Add | Typed readiness checks |
| `src/tools/release-readiness-check.ts` | Add | CLI for staging/production config readiness |
| `src/tools/smoke-release.ts` | Add | Optional CLI for health/ready/metrics/serverInfo smoke |
| `src/db/seeds/seed-sprint8-uat.ts` | Add | UAT data seed |
| `tests/unit/release-readiness.test.ts` | Add | Config readiness and release metadata tests |
| `tests/integration/sprint8-uat-seed.test.ts` | Add | Seed idempotency and actor data tests |

These files are a plan, not mandatory names. During coding, prefer existing project naming patterns if they differ.

---

## 4. Release Metadata Contract

### 4.1 Data

| Field | Source | Expose? | Notes |
| ----- | ------ | ------- | ----- |
| `name` | constant/package | Yes | `microlearning-api` |
| `environment` | `NODE_ENV` | Yes | No secret |
| `version` | package or `RELEASE_VERSION` | Yes | Build/release tracking |
| `commitSha` | `RELEASE_COMMIT_SHA` | Yes, short form | Never expose token |
| `buildTime` | `RELEASE_BUILD_TIME` | Yes | ISO string |
| `requestId` | request middleware | Yes | Trace |

### 4.2 GraphQL/API Options

Preferred implementation:

- Extend existing `serverInfo` with safe release fields.
- Keep `/health` minimal.
- Keep `/ready` DB-focused.
- Avoid exposing env variable values.

Acceptance:

- `serverInfo` returns version/SHA/buildTime when env exists.
- Missing release env does not crash local dev.
- Production error response remains safe.

---

## 5. Config Readiness Check

Create a command:

```powershell
cd Backend
npm run release:check
```

Suggested checks:

| Check ID | Rule | Severity |
| -------- | ---- | -------- |
| CFG-S8-01 | `MONGODB_URI` exists and is not placeholder | P0 |
| CFG-S8-02 | JWT/refresh/reset/CSRF secrets length valid | P0 |
| CFG-S8-03 | `CORS_ALLOWED_ORIGINS` explicit, no `*` | P0 |
| CFG-S8-04 | `COOKIE_SECURE=true` for staging/production HTTPS | P0 |
| CFG-S8-05 | `GRAPHQL_INTROSPECTION=false` for production | P0 |
| CFG-S8-06 | `CSRF_ENABLED=true` for cookie-auth staging/production | P0 |
| CFG-S8-07 | `UPLOAD_PROVIDER=cloudinary` has required Cloudinary vars | P0 |
| CFG-S8-08 | `LOG_LEVEL` not `debug` in production | P1 |
| CFG-S8-09 | `JOB_SCHEDULER_ENABLED` decision recorded | P1 |
| CFG-S8-10 | `BACKUP_ENABLED` decision recorded | P1 |

Output shape:

```json
{
  "environment": "staging",
  "overallStatus": "pass",
  "checks": [
    { "id": "CFG-S8-01", "status": "pass", "severity": "P0" }
  ]
}
```

No secrets must be printed.

---

## 6. UAT Seed Plan

### 6.1 Required Actors

| Actor | Email pattern | Purpose |
| ----- | ------------- | ------- |
| Admin | `admin.sprint8@example.test` | Admin dashboard/users/courses/tickets/audit |
| Instructor | `instructor.sprint8@example.test` | Course authoring/upload/publish/message |
| Learner | `learner.sprint8@example.test` | Catalog/enroll/learning/message/ticket/notification |
| Locked user | `locked.learner.sprint8@example.test` | Auth negative test |

Use a password from env or a safe documented default for local only, never production.

### 6.2 Required Data

| Data | Details |
| ---- | ------- |
| Published free course | At least one section and video/article/flashcard lesson |
| Published paid course | Mock payment checkout enabled |
| Draft course | Instructor publish checklist testing |
| Enrollment | Learner enrolled in at least one course |
| Progress | Partially completed lesson and completed lesson |
| Message | Learner/instructor conversation with unread state |
| Ticket | open and in_progress examples |
| Notification | unread/read examples |
| Upload asset | Avatar/course thumbnail/video sample if provider allows |
| Audit log | Admin action examples |

### 6.3 Seed Rules

- Idempotent: running twice updates/reuses known records.
- Safe: blocked in production unless `ALLOW_UAT_SEED=true`.
- No real PII.
- Logs IDs/counts only, no password values.
- Can be reset in dev/staging only with explicit flag.

---

## 7. Backend Tests

| Test | Purpose |
| ---- | ------- |
| Release metadata test | `serverInfo` has safe release fields |
| Config readiness test | production-like env catches unsafe config |
| UAT seed test | creates required actors/data idempotently |
| Smoke script test | validates parser/output without requiring public network |
| Regression | Full backend suite remains pass |

---

## 8. Backend Exit Criteria

- [x] `npm run lint` pass.
- [x] `npm test` pass.
- [x] `npm run build` pass.
- [x] Release readiness command exists or exact manual equivalent is documented.
- [x] UAT seed script exists and has tests.
- [x] `serverInfo` exposes safe release metadata for smoke.
- [x] No secret printed in readiness output.

Implementation evidence captured on 2026-07-02:

- Added `release:check`, `schema:export`, `db:index-report`, `smoke:release`, and `seed:uat` scripts.
- Added release fields to GraphQL `serverInfo`: `version`, `commitSha`, `buildTime`.
- Added idempotent Sprint 8 UAT seed with admin/instructor/learner/locked learner, free/paid/draft courses, lessons, enrollment, progress, pending mock payment, message, ticket, notification, upload asset, and audit log.
- Backend gates passed: `npm run lint`, `npm test` (13 files / 72 tests), `npm run build`.
