# Sprint 8 Closeout Evidence - Release Candidate

> Closeout date: 2026-07-02  
> Status: Sprint 8 closed as a conditional release candidate. Code, automated gates, UAT seed and local release smoke passed. Production Go still requires manual cloud backup/restore and visual UAT sign-off.

---

## 1. Automated Gate Summary

| Area | Command | Result | Evidence |
| ---- | ------- | ------ | -------- |
| Backend lint | `cd Backend && npm run lint` | Pass | `Plans/Sprint-8/evidence/backend-lint.log` |
| Backend test | `cd Backend && npm test` | Pass, 13 files / 72 tests | `Plans/Sprint-8/evidence/backend-test.log` |
| Backend build | `cd Backend && npm run build` | Pass | `Plans/Sprint-8/evidence/backend-build.log` |
| Frontend lint | `cd Frontend && npm run lint` | Pass | `Plans/Sprint-8/evidence/frontend-lint.log` |
| Frontend test | `cd Frontend && npm test` | Pass, 14 files / 63 tests | `Plans/Sprint-8/evidence/frontend-test.log` |
| Frontend build | `cd Frontend && npm run build` | Pass, no Vite chunk-size warning | `Plans/Sprint-8/evidence/frontend-build.log` |

---

## 2. Release / Ops Evidence

| Gate | Result | Evidence |
| ---- | ------ | -------- |
| Release config check | Pass with 1 development warning for placeholder secrets before staging/production | `Plans/Sprint-8/evidence/backend-release-check.log` |
| GraphQL schema export | Pass | `Backend/artifacts/graphql/schema.graphql`, `Plans/Sprint-8/evidence/backend-schema-export.log` |
| Database expected-index report | Pass, 14 model collections covered | `Backend/artifacts/database/index-report.json`, `Plans/Sprint-8/evidence/backend-index-report.log` |
| UAT seed | Pass, idempotent dataset created/updated in configured MongoDB | `Plans/Sprint-8/evidence/backend-seed-uat.log` |
| Backend release smoke | Pass: `/health`, `/ready`, `/metrics`, GraphQL `serverInfo` | `Plans/Sprint-8/evidence/backend-release-smoke.log` |
| Frontend preview smoke | Pass: `/`, `/login`, `/courses`, `/learn`, `/instructor`, `/admin` return SPA HTML | `Plans/Sprint-8/evidence/frontend-preview-smoke.log` |
| Upload cleanup job dry-run | Pass, matched 0, deleted 0, failed 0 | `Plans/Sprint-8/evidence/backend-upload-cleanup-dry-run.log` |
| Audit retention dry-run | Pass, matched 0, deleted 0 | `Plans/Sprint-8/evidence/backend-audit-retention-dry-run.log` |

---

## 3. UAT Dataset

| Actor/Data | Result |
| ---------- | ------ |
| Admin | `admin.sprint8@example.test` |
| Instructor | `instructor.sprint8@example.test` |
| Learner | `learner.sprint8@example.test` |
| Locked learner | `locked.learner.sprint8@example.test` |
| Courses | 1 free published, 1 paid published, 1 draft instructor course |
| Content | 3 sections, 5 lessons across video, flashcard and article |
| Learner state | Active enrollment, partial progress, pending mock payment session |
| Communication/support | Message, ticket, notifications and audit log seeded |

Password is controlled by `UAT_SEED_PASSWORD`; do not store it in documents.

---

## 4. Final Decision

| Scope | Decision | Reason |
| ----- | -------- | ------ |
| Sprint 8 code closeout | Go | Backend/frontend code, tests, build, release scripts and smoke passed |
| Local/dev release candidate | Go | UAT seed and smoke passed against configured development services |
| Production deployment | Conditional Go / currently blocked | Requires production secrets, manual Atlas backup/restore drill and visual UAT sign-off |

---

## 5. Deferred Production Risks

| Risk | Severity | Owner | Mitigation | Target |
| ---- | -------- | ----- | ---------- | ------ |
| Development `.env` still uses placeholder-like JWT/CSRF secrets | P0 before staging/production | Tech Lead/Ops | Replace with strong secret values in deployment secret manager | Before staging deploy |
| MongoDB Atlas backup/restore drill was not executed manually | P0 before production | Ops/Project Owner | Restore latest snapshot to isolated DB, run smoke queries, record RTO/RPO | Before production Go |
| Responsive visual UAT across target viewports still needs human/browser review | P1 | QA/Frontend | Run viewport matrix from Sprint 8 guide and record screenshots/issues | Before production Go |
| Real Cloudinary upload UX needs browser verification with configured account | P1 | QA/Frontend/Ops | Test avatar/course thumbnail/video upload positive and negative paths | Before production Go |

---

## 6. Closeout Statement

Sprint 8 is closed for development execution. The project is ready to proceed to final UAT/sign-off or a deployment hardening sprint. It is not yet an unconditional production Go until the deferred production risks above are resolved or formally accepted.
