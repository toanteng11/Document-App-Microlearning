# Sprint 7 Report - Upload, Security Hardening & Observability

> Status: Closed. Sprint 7 implementation, automated QA, live backend smoke, database verification and DevOps dry-runs passed on 2026-07-01.

---

## 1. Sprint Summary

| Item | Result |
| ---- | ------ |
| Sprint | Sprint 7 |
| Theme | Upload, security hardening and observability |
| Date started | 2026-07-01 |
| Date closed | 2026-07-01 |
| Overall status | Done |
| Backend status | Done - automated gates pass |
| Frontend status | Done - automated gates pass |
| QA status | Done - automated QA plus live dev smoke pass |

---

## 2. Completed Scope

| Area | Planned outcome | Status | Evidence |
| ---- | --------------- | ------ | -------- |
| Upload backend | REST upload, metadata, validation, storage provider | Done | `UploadAsset`, REST `/upload/*`, local + Cloudinary provider |
| Upload frontend | Avatar/course/video upload UX | Done | upload client/hook/component, profile avatar, course create/edit thumbnail, lesson video/thumbnail |
| Upload lifecycle | Link assets and cleanup orphan files | Backend done | link-by-url for profile/course/lesson; upload cleanup dry-run/apply service |
| GraphQL security | Depth, complexity and pagination cap | Backend done | depth/complexity validation tests; pagination cap already enforced/rejected in validators |
| CSRF/rate limit | Cookie-mode CSRF and baseline rate limiting | Backend done | REST upload CSRF + in-memory rate limit tests |
| Observability | request logs, metrics, health/ready evidence | Backend done | request duration logging + `/metrics` safe endpoint |
| Tests | backend/frontend Sprint 7 tests | Done | backend 11 files / 68 tests pass; frontend 13 files / 59 tests pass |

---

## 3. Backend Evidence

| Command/Test | Result | Notes |
| ------------ | ------ | ----- |
| `cd Backend && npm run lint` | Pass | ESLint completed successfully |
| `cd Backend && npm test` | Pass | 11 test files, 68 tests |
| `cd Backend && npm run build` | Pass | TypeScript build completed |
| `cd Backend && npm run job:cleanup:uploads -- --mode=dry-run` | Pass | MongoDB Atlas dev DB: matched 0, deleted 0, failed 0 |
| `cd Backend && npm run job:audit-retention -- --mode=dry-run` | Pass | MongoDB Atlas dev DB: retentionDays 365, matched 0, deleted 0 |
| Upload tests | Pass | avatar/course thumbnail/lesson video positive + negative validation |
| Security tests | Pass | CSRF cookie mode, bearer allowed, rate limit, GraphQL depth/complexity |
| Live backend smoke | Pass | `/health`, `/ready`, `/metrics`, GraphQL `serverInfo` |
| Database index verification | Pass | `upload_assets` indexes verified on MongoDB Atlas dev DB |

---

## 4. Frontend Evidence

| Command/Test | Result | Notes |
| ------------ | ------ | ----- |
| `cd Frontend && npm run lint` | Pass | ESLint completed successfully |
| `cd Frontend && npm test` | Pass | 13 test files, 59 tests |
| `cd Frontend && npm run build` | Pass | TypeScript + Vite build completed; Vite reports non-blocking chunk-size warning |
| Upload UI tests | Pass | `tests/component/Sprint7Upload.test.tsx`, 7 upload UX tests |
| Frontend preview smoke | Pass | Vite preview served built app root at `http://127.0.0.1:4173` |

---

## 5. Smoke Result

| Flow | Status | Notes |
| ---- | ------ | ----- |
| Avatar upload | Done | Backend integration and frontend component tests pass |
| Course thumbnail upload | Done | Backend integration and frontend create/edit course upload tests pass |
| Lesson video upload | Done | Backend integration and frontend lesson upload tests pass |
| Wrong type rejection | Done | Client precheck and backend validation tests pass |
| Oversized file rejection | Done | Upload validation tests pass |
| MIME spoof rejection | Done | Backend MIME/magic-byte validation tests pass |
| CSRF rejection/success | Done | CSRF negative and bearer-token success tests pass |
| Rate limit rejection | Done | Rate-limit tests pass |
| GraphQL depth/complexity rejection | Done | GraphQL abuse tests pass |
| Metrics/health/ready | Done | Live local backend smoke pass |
| Cleanup dry-run | Done | MongoDB Atlas dry-run pass; no deletion |
| Sprint 0-6 regression | Done | Full backend and frontend test suites pass |

---

## 6. Not Completed / Deferred Items

| Item | Reason | Mitigation | Target sprint |
| ---- | ------ | ---------- | ------------- |
| Production Cloudinary account hardening | Dev credentials are enough for Sprint 7, but production needs secret manager/domain policy | Keep backend provider interface and document final deployment settings | Sprint 8/deployment |
| Malware scanning | Provider policy not selected | Keep validation + future quarantine hook | Pre-production |
| Redis/WAF rate limit | Infra dependent | In-memory limiter for MVP, document replacement | Deployment |
| Full OpenTelemetry | Platform dependent | Structured logs + metrics baseline | Sprint 8/deployment |
| Production bundle splitting | Current Vite build passes but warns about one chunk > 500 kB | Add lazy routes/manual chunks after Sprint 7 closeout | Sprint 8/performance |

---

## 7. Bugs / Risks

| Issue | Severity | Owner | Next action |
| ----- | -------- | ----- | ----------- |
| Stakeholder UAT with real browser session | Medium | Project owner + dev | Run Sprint 8 UAT/release readiness with seeded accounts and real Cloudinary dev env |
| Vite chunk-size warning remains | Low | Frontend | Split admin/instructor/learner routes with lazy loading in performance pass |

---

## 8. Decision Log

| Decision | Reason | Impact |
| -------- | ------ | ------ |
| Keep binary upload outside GraphQL | GraphQL should not carry large binary data | REST upload route plus GraphQL URL fields |
| Use link-by-url for Sprint 7 | Avoid breaking existing GraphQL inputs | Upload metadata can link after domain mutation |
| Cloudinary provider first | Owner selected Cloudinary for upload | Backend validates first, then uploads to Cloudinary; local provider remains test fallback |
| Dry-run cleanup default | Avoid accidental file deletion | Safer production posture |
| Frontend uploads through backend REST only | Keeps Cloudinary secrets off the client | UI receives public URL and then persists it through existing GraphQL fields |

---

## 9. Sprint 8 Handoff Notes

| Sprint 8 input | Notes |
| -------------- | ----- |
| UAT | Verify upload UX with stakeholder and real browser smoke |
| Release evidence | Add upload/security/observability proof to production evidence checklist |
| Storage provider | Harden Cloudinary account, secret manager path and backup/export policy |
| Monitoring | Map `/metrics`/logs to chosen observability platform |
| Backup/restore | Include upload storage object restore sample in drill |
| Performance | Address Vite chunk-size warning with route-level lazy loading/manual chunks |
| Evidence | Use `07-Sprint-7-Closeout-Evidence.md` as the Sprint 7 baseline for release readiness |
