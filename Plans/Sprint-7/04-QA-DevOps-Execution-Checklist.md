# Sprint 7 QA, DevOps & Execution Checklist

---

## 1. Objective

Close Sprint 7 with evidence that upload/security/observability hardening is implemented without regressing Sprint 0-6 core flows.

---

## 2. Test Traceability Matrix

| Test group | BA reference | Backend coverage | Frontend coverage |
| ---------- | ------------ | ---------------- | ----------------- |
| Upload avatar | `SEC-UP-001`, profile screen | REST upload + profile link tests | Profile upload UI tests |
| Upload thumbnail | `SEC-UP-002`, course authoring | REST upload + course link tests | Course form upload tests |
| Upload video | `SEC-UP-003`, lesson authoring | REST upload + lesson link tests | Lesson editor upload tests |
| MIME/magic/size | `SEC-UP-004` | negative tests | client precheck tests |
| Storage key | `SEC-UP-005` | random key assertion | no direct filename assumption |
| CSRF | `SEC-SESS-002` | cookie-mode mutation/upload tests | CSRF header helper tests |
| GraphQL abuse | `SEC-GQL-003..006` | depth/complexity/rate tests | no excessive client query |
| Observability | Monitoring 11.6 | request/metrics tests | error/requestId display |
| Cleanup jobs | Security Backup 11.5 | job dry-run/apply tests | N/A |

---

## 3. Backend QA Checklist

### 3.1 Upload Positive

- [ ] Authenticated user uploads avatar jpg/png/webp.
- [ ] Instructor uploads course thumbnail.
- [ ] Instructor uploads lesson thumbnail.
- [ ] Instructor uploads lesson video mp4/webm.
- [ ] Upload response includes asset id, usage type, size and public URL.
- [ ] `upload_assets` document is created.
- [ ] Storage key is random and not original filename.
- [ ] Profile/course/lesson update links asset.

### 3.2 Upload Negative

- [ ] Anonymous upload rejected.
- [ ] Locked account upload rejected.
- [ ] Learner cannot upload course/lesson media.
- [ ] Missing file rejected.
- [ ] Multiple files rejected.
- [ ] Oversized file rejected.
- [ ] Wrong extension rejected.
- [ ] MIME spoof rejected.
- [ ] Invalid magic bytes rejected.
- [ ] Storage failure returns safe error.
- [ ] Error response includes requestId.

### 3.3 Security

- [ ] Cookie-mode mutation without CSRF rejected when enabled.
- [ ] Cookie-mode upload without CSRF rejected when enabled.
- [ ] Bearer token smoke still works with CSRF enabled.
- [ ] Rate limit rejects after threshold.
- [ ] Rate limit response has Retry-After.
- [ ] GraphQL deep query rejected.
- [ ] GraphQL high-complexity query rejected.
- [ ] Pagination `limit > 100` rejected or capped according contract.
- [ ] Production internal error does not expose stack trace.

### 3.4 Observability / Jobs

- [ ] `/health` returns safe public status.
- [ ] `/ready` checks database.
- [ ] `/metrics` returns safe counters.
- [ ] Request log includes requestId/status/duration.
- [ ] Logs do not include cookie/token/password/raw file.
- [ ] Upload cleanup dry-run does not delete.
- [ ] Upload cleanup apply deletes eligible orphan.
- [ ] Audit retention dry-run does not delete audit by default.

---

## 4. Frontend QA Checklist

### 4.1 Profile Upload

- [ ] Avatar file picker appears on `/profile`.
- [ ] jpg/png/webp precheck passes.
- [ ] wrong type precheck fails before request.
- [ ] oversized file precheck fails before request.
- [ ] progress bar renders.
- [ ] cancel/retry works.
- [ ] uploaded URL is saved with profile mutation.

### 4.2 Course Upload

- [ ] Course create/edit shows thumbnail upload.
- [ ] Preview updates after upload.
- [ ] Save course sends uploaded thumbnail URL.
- [ ] Server upload error displays safe message/requestId.

### 4.3 Lesson Upload

- [ ] Video lesson create/edit shows video upload.
- [ ] Video progress is visible.
- [ ] Cancel/retry works.
- [ ] Uploaded URL populates `video_url`.
- [ ] Thumbnail upload populates `thumbnail_url`.
- [ ] Existing manual URL remains supported as fallback.

### 4.4 Security Client

- [ ] CSRF cookie helper sends `X-CSRF-Token`.
- [ ] No token stored in localStorage.
- [ ] RequestId still sent for GraphQL and REST upload.
- [ ] Upload error states do not reveal stack/raw server detail.

---

## 5. DevOps Checklist

### 5.1 Before Coding

- [ ] Sprint 6 automated gates still pass.
- [ ] Backend `.env` connects to MongoDB Atlas/dev DB.
- [ ] Confirm Cloudinary dev account exists.
- [ ] Add Cloudinary env values to local `.env`, never to `.env.example`.
- [ ] Confirm upload local storage directory is gitignored for test/offline fallback.
- [ ] Confirm no production secret in `.env.example`.
- [ ] Confirm chosen local upload base URL.

### 5.2 During Coding

- [ ] Add dependency only if needed and record why.
- [ ] Keep upload route before 404 handler.
- [ ] Keep binary upload outside GraphQL.
- [ ] Keep max file sizes configurable/testable.
- [ ] Keep tests using tiny fixture files.
- [ ] Do not commit uploaded files.
- [ ] Do not log raw file or token/cookie.
- [ ] Keep cleanup job dry-run default.

### 5.3 Closeout Commands

Backend:

```powershell
cd Backend
npm run lint
npm test
npm run build
npm run job:cleanup:uploads -- --mode=dry-run
```

Frontend:

```powershell
cd Frontend
npm run lint
npm test
npm run build
```

Manual smoke:

```text
1. Start backend.
2. Start frontend.
3. Login learner/instructor/admin.
4. Run upload/security UI smoke in `06-Sprint-7-Manual-Smoke-Guide.md`.
5. Record results in `Sprint Report.md`.
```

---

## 6. Regression Checklist From Sprint 0-6

- [ ] Backend health/serverInfo works.
- [ ] Auth login/register/logout/reset still works.
- [ ] Profile route still works after avatar upload changes.
- [ ] Catalog course list/detail still works.
- [ ] Instructor course create/edit still works.
- [ ] Section/lesson authoring still works.
- [ ] Publish/archive owner/admin rules still work.
- [ ] Free enroll still works.
- [ ] Mock paid checkout still works.
- [ ] Learner dashboard/lesson progress still works.
- [ ] Messaging learner/instructor still works.
- [ ] Support ticket lifecycle still works.
- [ ] Notification badge/center still works.
- [ ] Admin dashboard/users/courses/audit still works.

---

## 7. Evidence To Record

| Evidence | Required |
| -------- | -------- |
| Backend lint/test/build | yes |
| Frontend lint/test/build | yes |
| Upload positive/negative tests | yes |
| Cloudinary provider smoke or mocked provider evidence | yes |
| Security abuse tests | yes |
| Cleanup dry-run output | yes |
| Manual smoke screenshots/notes | recommended |
| Known bundle/dependency warnings | yes |
| Cloudinary production hardening decision | yes |

---

## 8. Deferred Risk Candidates

| Risk | Why may be deferred | Target |
| ---- | ------------------- | ------ |
| Production Cloudinary account hardening | Needs real project/domain/security policy | Sprint 8/deployment |
| Malware scanner | Need provider and policy | Pre-production |
| Redis-backed rate limit | Need infra | Production deployment |
| Full OpenTelemetry | Need observability platform | Sprint 8/deployment |
| WAF/CDN config | Cloud provider dependent | Deployment |

---

## 9. Automated Evidence Run

| Date | Area | Command | Result | Notes |
| ---- | ---- | ------- | ------ | ----- |
| 2026-07-01 | Backend | `npm run lint` | Pass | ESLint completed successfully |
| 2026-07-01 | Backend | `npm test` | Pass | 11 test files, 68 tests |
| 2026-07-01 | Backend | `npm run build` | Pass | TypeScript build completed |
| 2026-07-01 | Backend Sprint 7 | `npm test -- tests/integration/upload-security.test.ts` | Pass | 1 test file, 8 upload/security tests |
| 2026-07-01 | DevOps | `npm run job:cleanup:uploads -- --mode=dry-run` | Pass | MongoDB Atlas dev DB: matched 0, deleted 0, failed 0 |
| 2026-07-01 | DevOps | `npm run job:audit-retention -- --mode=dry-run` | Pass | MongoDB Atlas dev DB: matched 0, deleted 0 |
| 2026-07-01 | Database | `upload_assets` index verification | Pass | All Sprint 7 indexes exist on MongoDB Atlas dev DB |
| 2026-07-01 | Observability | `/health`, `/ready`, `/metrics`, GraphQL `serverInfo` | Pass | Live local backend smoke from production build |
| 2026-07-01 | Frontend | `npm run lint` | Pass | ESLint completed successfully |
| 2026-07-01 | Frontend | `npm test` | Pass | 13 test files, 59 tests |
| 2026-07-01 | Frontend | `npm run build` | Pass | Build completed; Vite chunk-size warning remains non-blocking |
| 2026-07-01 | Frontend smoke | Vite preview root smoke | Pass | Built app served 200 at `http://127.0.0.1:4173` |

Stakeholder UAT with a real browser session and production Cloudinary hardening are handed off to Sprint 8 release readiness.
