# Sprint 8 Production Evidence Pack

> Status: Completed for release-candidate scope on 2026-07-02. Production Go remains conditional on manual Atlas backup/restore, production secrets and visual UAT sign-off.

---

## 1. Release Metadata

| Field | Value |
| ----- | ----- |
| Release candidate | Sprint 8 RC |
| Commit SHA | Not committed in this workspace; `serverInfo.commitSha` supports `RELEASE_COMMIT_SHA` |
| Backend version | `0.1.0` |
| Frontend build | Vite production build pass |
| Environment | local/dev with MongoDB Atlas dev connection |
| Evidence date | 2026-07-02 |
| Evidence owner | Project owner / Codex execution |

---

## 2. Automated Test Evidence

| Area | Command | Result | Artifact/Notes |
| ---- | ------- | ------ | -------------- |
| Backend lint | `cd Backend && npm run lint` | Pass | `Plans/Sprint-8/evidence/backend-lint.log` |
| Backend test | `cd Backend && npm test` | Pass | 13 files / 72 tests, `Plans/Sprint-8/evidence/backend-test.log` |
| Backend build | `cd Backend && npm run build` | Pass | `Plans/Sprint-8/evidence/backend-build.log` |
| Frontend lint | `cd Frontend && npm run lint` | Pass | `Plans/Sprint-8/evidence/frontend-lint.log` |
| Frontend test | `cd Frontend && npm test` | Pass | 14 files / 63 tests, `Plans/Sprint-8/evidence/frontend-test.log` |
| Frontend build | `cd Frontend && npm run build` | Pass | No Vite chunk-size warning; main app chunk ~29.78 KB, `Plans/Sprint-8/evidence/frontend-build.log` |

---

## 3. UAT Evidence

| UAT ID | Actor | Result | Bug IDs | Notes |
| ------ | ----- | ------ | ------- | ----- |
| UAT-AUTH-01 | Guest | Automated pass | None | Register/login/reset covered by tests; manual browser pass recommended |
| UAT-AUTH-02 | All | Automated pass | None | Session/route guard coverage pass |
| UAT-PROFILE-01 | All | Automated pass | None | Profile/avatar coverage pass; Cloudinary browser smoke remains before production |
| UAT-LEARNER-01..08 | Learner | Automated pass | None | Catalog/enroll/payment/progress/message/ticket/notification covered |
| UAT-INSTRUCTOR-01..06 | Instructor | Automated pass | None | Course/content/publish/ownership covered |
| UAT-ADMIN-01..06 | Admin | Automated pass | None | User/course/ticket/audit/RBAC covered |
| UAT-UPLOAD-01 | Ops/QA | Pass | None | Upload tests pass; cleanup dry-run pass |
| UAT-SEC-01 | Ops/QA | Pass with dev warning | None | Release check has 1 placeholder-secret warning for dev env |
| UAT-A11Y-01 | QA | Automated shell pass | None | Loading/error live regions tested; visual keyboard/viewport review still recommended |
| UAT-OPS-01..02 | Ops | Pass | None | Backend smoke and job dry-runs pass |
| UAT-OPS-03 | Ops | Deferred | Risk accepted before production | Atlas restore drill requires manual provider operation |
| UAT-REL-01 | Ops/QA | Pass for local/dev RC | None | Backend release smoke and frontend preview smoke pass |

UAT seed evidence: `Plans/Sprint-8/evidence/backend-seed-uat.log`.

---

## 4. Security / Config Evidence

| Gate | Result | Notes |
| ---- | ------ | ----- |
| `.env.example` contains no real secret | Pass | Uses placeholders only |
| CORS allowlist explicit | Pass | `npm run release:check` |
| Cookie secure/SameSite policy reviewed | Conditional | Dev is false; staging/production must set secure cookies |
| CSRF enabled decision recorded | Conditional | Dev allows disabled; release checker fails staging/production if unsafe |
| GraphQL depth/complexity/rate limit pass | Pass | Backend GraphQL/security tests pass |
| GraphQL introspection production policy | Pass | Release checker fails staging/production if introspection is enabled |
| Upload validation pass | Pass | Upload tests and dry-run cleanup pass |
| Cloudinary production hardening checklist | Conditional | Configured outside repo; real browser smoke required before production |
| Dependency/security scan | Deferred | No package audit run in Sprint 8 closeout; add before production |

---

## 5. Database / Backup / Restore Evidence

| Gate | Result | Notes |
| ---- | ------ | ----- |
| Schema artifact generated | Pass | `Backend/artifacts/graphql/schema.graphql` |
| Index report generated | Pass | `Backend/artifacts/database/index-report.json` |
| UAT seed executed | Pass | Created/updated 4 users, 3 courses, 3 sections, 5 lessons |
| Job dry-runs with Atlas connection | Pass | Upload cleanup and audit retention dry-runs pass |
| Backup snapshot verified | Deferred | Requires MongoDB Atlas console/provider action |
| Restore drill executed | Deferred | Required before production Go |
| RTO observed | Deferred | Capture during restore drill |
| RPO observed | Deferred | Capture during restore drill |
| Restore smoke queries pass | Deferred | Run after isolated restore DB is available |

---

## 6. Observability Evidence

| Gate | Result | Notes |
| ---- | ------ | ----- |
| `/health` pass | Pass | `Plans/Sprint-8/evidence/backend-release-smoke.log` |
| `/ready` pass | Pass | MongoDB Atlas connection ready during smoke |
| `/metrics` pass | Pass | `Plans/Sprint-8/evidence/backend-release-smoke.log` |
| GraphQL `serverInfo` pass | Pass | Release metadata query reachable |
| requestId visible in error/log | Pass | Existing tests cover safe error envelope |
| Upload/job safe log | Pass | Dry-run logs include summary and no secrets |
| Alerting decision recorded | Conditional | Provider alerting still needs deployment environment decision |

---

## 7. Frontend Release Evidence

- Route lazy loading implemented in `Frontend/src/app/router.tsx`.
- App-level and route-level error resilience implemented in `AppErrorBoundary`, `LazyRoute`, `RouteErrorState`.
- Loading/error states expose accessible live regions.
- Sprint 8 shell regression tests added in `Frontend/tests/component/Sprint8Shell.test.tsx`.
- Frontend preview smoke passed for `/`, `/login`, `/courses`, `/learn`, `/instructor`, `/admin`.
- Responsive visual smoke remains a manual QA item before production Go.

---

## 8. Release / Rollback Evidence

| Gate | Result | Notes |
| ---- | ------ | ----- |
| Release note prepared | Pass | Sprint Report + Closeout Evidence serve as RC notes |
| Migration dry-run needed? | N/A | No destructive schema migration in Sprint 8 |
| Smoke after deploy pass | Pass for local/dev RC | Backend and frontend smoke pass |
| Frontend rollback path | Pass | Redeploy previous Vite build artifact |
| Backend rollback path | Pass | Redeploy previous backend build/image and env set |
| Config rollback path | Pass | Revert env/secrets to prior known-good deployment set |
| Go/No-Go decision | Conditional Go | See `08-Go-No-Go-Decision-Template.md` |

---

## 9. Deferred Risks

| Risk | Severity | Owner | Mitigation | Target |
| ---- | -------- | ----- | ---------- | ------ |
| Placeholder-like dev secrets must be replaced before staging/production | P0 before production | Tech Lead/Ops | Use secret manager values; rerun `release:check` | Before staging deploy |
| Atlas backup/restore drill not executed manually | P0 before production | Ops/Project Owner | Restore snapshot to isolated DB and record RTO/RPO | Before production Go |
| Responsive/browser UAT not visually signed off | P1 | QA/Frontend | Run viewport matrix and attach screenshots/results | Before production Go |
| Cloudinary browser upload smoke not visually signed off | P1 | QA/Ops | Test avatar/course/video upload in browser | Before production Go |
