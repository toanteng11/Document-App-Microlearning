# Sprint 7 Closeout Evidence

> Closeout date: 2026-07-01. Scope: upload, security hardening, database/API verification, observability and DevOps dry-run evidence.

---

## 1. Final Status

| Area | Status | Evidence |
| ---- | ------ | -------- |
| Backend implementation | Done | lint/test/build pass |
| Frontend implementation | Done | lint/test/build pass |
| Upload smoke | Done | backend integration tests + frontend upload component tests |
| Security smoke | Done | CSRF/rate/depth/complexity tests pass |
| Database/API verification | Done | `upload_assets` indexes verified on MongoDB Atlas dev DB |
| Observability smoke | Done | `/health`, `/ready`, `/metrics`, GraphQL `serverInfo` live local smoke pass |
| Cleanup jobs | Done | upload cleanup dry-run and audit retention dry-run pass on MongoDB Atlas dev DB |
| Regression Sprint 0-6 | Done | full backend and frontend test suites pass |

---

## 2. Backend Evidence

| Command | Result | Notes |
| ------- | ------ | ----- |
| `cd Backend && npm run lint` | Pass | ESLint completed successfully |
| `cd Backend && npm test` | Pass | 11 test files, 68 tests |
| `cd Backend && npm run build` | Pass | TypeScript build completed |
| `cd Backend && npm test -- tests/integration/upload-security.test.ts` | Pass | 1 test file, 8 Sprint 7 upload/security tests |

---

## 3. Frontend Evidence

| Command | Result | Notes |
| ------- | ------ | ----- |
| `cd Frontend && npm run lint` | Pass | ESLint completed successfully |
| `cd Frontend && npm test` | Pass | 13 test files, 59 tests |
| `cd Frontend && npm run build` | Pass | Build completed; Vite chunk-size warning remains non-blocking |
| `cd Frontend && npm test -- tests/component/Sprint7Upload.test.tsx` | Pass | 7 upload UX tests |
| Frontend preview smoke | Pass | `http://127.0.0.1:4173` returned 200 and served app root |

---

## 4. DevOps / Job Evidence

| Job | Mode | Result | Output summary |
| --- | ---- | ------ | -------------- |
| `npm run job:cleanup:uploads -- --mode=dry-run` | dry-run | Pass | matched 0, deleted 0, failed 0, duration 856 ms |
| `npm run job:audit-retention -- --mode=dry-run` | dry-run | Pass | retentionDays 365, matched 0, deleted 0, duration 767 ms |

Both jobs connected to MongoDB Atlas dev DB and closed the database connection cleanly. No destructive delete was executed.

---

## 5. Live Backend Smoke Evidence

| Endpoint / Flow | Result | Notes |
| --------------- | ------ | ----- |
| `GET /health` | Pass | status `ok` |
| `GET /ready` | Pass | status `ready`, database ready `true` |
| `GET /metrics` | Pass | metrics object returned and request counters available |
| `POST /graphql` `serverInfo` | Pass | server name `microlearning-api`, environment `development` |

Backend server was started temporarily from the production build and stopped after smoke.

---

## 6. Database Evidence

`upload_assets` indexes verified on MongoDB Atlas dev DB:

| Index | Key |
| ----- | --- |
| `_id_` | `{ _id: 1 }` |
| `storage_key_1` | `{ storage_key: 1 }` |
| `owner_id_1_created_at_-1` | `{ owner_id: 1, created_at: -1 }` |
| `usage_type_1_status_1_created_at_-1` | `{ usage_type: 1, status: 1, created_at: -1 }` |
| `linked_to_type_1_linked_to_id_1` | `{ linked_to_type: 1, linked_to_id: 1 }` |
| `status_1_created_at_1` | `{ status: 1, created_at: 1 }` |
| `checksum_sha256_1` | `{ checksum_sha256: 1 }` |

---

## 7. Closeout Notes

| Item | Status | Handoff |
| ---- | ------ | ------- |
| Real Cloudinary credentials | Configured in backend `.env` by owner | Keep secrets out of docs and frontend env |
| Real browser stakeholder UAT | Not required to block Sprint 7 closeout | Run in Sprint 8 UAT/release readiness |
| Vite chunk-size warning | Non-blocking | Optimize with lazy loading/manual chunks in Sprint 8/performance |
| Production Cloudinary hardening | Deferred | Move to Sprint 8/deployment checklist |
