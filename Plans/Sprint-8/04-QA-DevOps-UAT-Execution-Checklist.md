# Sprint 8 QA, DevOps & UAT Execution Checklist

---

## 1. Objective

Run Sprint 8 as release-candidate validation: automated gates, UAT by actor, security/config checks, backup/restore drill, observability smoke, release/rollback readiness and Go/No-Go evidence.

---

## 2. Entry Checklist

- [x] Sprint 7 report is closed.
- [x] Backend lint/test/build pass.
- [x] Frontend lint/test/build pass.
- [x] UAT accounts/data plan ready and `seed:uat` executed.
- [ ] Backend `.env` has no known invalid value. Current dev env has one placeholder-secret warning before staging/production.
- [x] Frontend env points to correct API/upload URL.
- [x] Cloudinary dev/staging credentials are configured outside repo.
- [x] MongoDB Atlas dev/staging access is available for dry-run/report.
- [x] Evidence pack template exists.

---

## 3. Automated Gates

Backend:

```powershell
cd Backend
npm run lint
npm test
npm run build
npm run job:cleanup:uploads -- --mode=dry-run
npm run job:audit-retention -- --mode=dry-run
```

Frontend:

```powershell
cd Frontend
npm run lint
npm test
npm run build
```

Optional Sprint 8 commands to add:

```powershell
cd Backend
npm run release:check
npm run seed:uat
npm run smoke:release
```

---

## 4. UAT Matrix

| UAT ID | Actor | Flow | Result |
| ------ | ----- | ---- | ------ |
| UAT-AUTH-01 | Guest | Register learner | Automated pass; manual browser review recommended |
| UAT-AUTH-02 | All | Login/logout/session | Automated pass; manual browser review recommended |
| UAT-AUTH-03 | Guest | Forgot/reset password | Automated pass; manual email/provider review later |
| UAT-PROFILE-01 | All | Profile/avatar update | Automated pass; Cloudinary browser smoke recommended |
| UAT-LEARNER-01 | Learner | Catalog search/filter/detail | Automated pass |
| UAT-LEARNER-02 | Learner | Free enroll + mock paid checkout | Automated pass |
| UAT-LEARNER-03 | Learner | Video resume | Automated pass |
| UAT-LEARNER-04 | Learner | Lesson/course completion | Automated pass |
| UAT-LEARNER-05 | Learner | Flashcard/article learning | Automated pass |
| UAT-LEARNER-06 | Learner | Message instructor | Automated pass |
| UAT-LEARNER-07 | Learner | Create/view ticket | Automated pass |
| UAT-LEARNER-08 | Learner | Notification center | Automated pass |
| UAT-INSTRUCTOR-01 | Instructor | Create course draft + thumbnail | Automated pass; upload browser smoke recommended |
| UAT-INSTRUCTOR-02 | Instructor | Create section/lesson/reorder | Automated pass |
| UAT-INSTRUCTOR-03 | Instructor | Upload video lesson | Automated test coverage; real browser upload recommended |
| UAT-INSTRUCTOR-04 | Instructor | Publish course | Automated pass |
| UAT-INSTRUCTOR-05 | Instructor | Manage own course only | Automated pass |
| UAT-INSTRUCTOR-06 | Instructor | Stats/message learner | Automated pass |
| UAT-ADMIN-01 | Admin | Manage user/role | Automated pass |
| UAT-ADMIN-02 | Admin | Lock/unlock user | Automated pass |
| UAT-ADMIN-03 | Admin | Archive course | Automated pass |
| UAT-ADMIN-04 | Admin | Ticket lifecycle | Automated pass |
| UAT-ADMIN-05 | Admin | Audit log viewer | Automated pass |
| UAT-ADMIN-06 | Admin | Admin RBAC negative smoke | Automated pass |
| UAT-UPLOAD-01 | Ops/QA | Upload lifecycle cleanup | Dry-run pass |
| UAT-SEC-01 | Ops/QA | Security smoke | Automated pass; release config check pass with dev warning |
| UAT-A11Y-01 | QA | Keyboard/accessibility smoke | Automated shell smoke pass; manual viewport review remains |
| UAT-OPS-01 | Ops | Health/ready/requestId | Release smoke pass |
| UAT-OPS-02 | Ops | Job monitoring | Dry-run pass |
| UAT-OPS-03 | Ops | Backup restore drill | Deferred with owner; required before production Go |
| UAT-REL-01 | Ops/QA | Release/rollback smoke | Backend and frontend smoke pass; rollback plan documented |

---

## 5. Bug Triage Rules

| Severity | Meaning | Sprint 8 decision |
| -------- | ------- | ----------------- |
| P0 | Data loss, auth/RBAC bypass, cannot login/enroll/learn broadly | No-Go |
| P1 | Critical path broken with limited workaround | No-Go unless risk accepted |
| P2 | Secondary feature or UI issue with workaround | Conditional Go possible |
| P3 | Cosmetic/text issue | Does not block |

Every bug must include:

- Module/screen/API.
- Severity.
- Steps to reproduce.
- Expected result.
- Actual result.
- Owner.
- Fix target or risk acceptance.

---

## 6. DevOps / Release Checklist

- [x] Release version and commit SHA recorded where available.
- [x] Build artifact paths recorded.
- [x] Backend/Frontend build pass.
- [x] `.env.example` has no real secret.
- [x] Staging/production env decision table completed for current scope.
- [x] CORS/CSRF/cookie/introspection/rate limit checked.
- [x] Cloudinary production hardening checklist recorded as production risk.
- [ ] MongoDB backup snapshot evidence recorded. Deferred before production Go.
- [ ] Restore drill evidence recorded. Deferred before production Go.
- [x] Health/ready/metrics smoke pass.
- [x] Job dry-runs pass.
- [x] Rollback plan reviewed.
- [x] Go/No-Go board completed.

---

## 7. Exit Checklist

- [x] All P0 Sprint 8 backend tasks done.
- [x] All P0 Sprint 8 frontend tasks done.
- [x] All P0 database/API tasks done or blocker/owner recorded.
- [x] All P0 QA/UAT tasks done or blocker/owner recorded.
- [x] Production evidence pack complete for release candidate scope.
- [x] Go/No-Go decision recorded.
- [x] Sprint Report completed.
