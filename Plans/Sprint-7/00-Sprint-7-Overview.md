# Sprint 7 Overview - Upload, Security Hardening & Observability

---

## 1. Sprint Goal

Sprint 7 khong mo them module nghiep vu lon. Muc tieu la lam cho MVP da co tu Sprint 0-6 tro nen an toan hon, co the van hanh hon va co bang chung production-readiness hon.

Theme chinh:

1. Upload media an toan cho avatar, course thumbnail, lesson video/thumbnail.
2. GraphQL abuse protection: depth limit, complexity/cost limit, pagination cap.
3. Rate limit baseline cho auth/public/upload/admin-sensitive action.
4. CSRF enforcement cho cookie-auth mutation/upload.
5. Observability baseline: structured request logs, metrics/health/ready, safe error.
6. Cleanup jobs: orphan upload cleanup va audit retention dry-run.
7. Evidence pack cho Sprint 8 UAT/release readiness.

---

## 2. Why Sprint 7 Now

Sprint 6 da hoan thien admin/audit, nghia la core MVP flow da du de demo:

- Auth/profile.
- Course catalog/authoring/content.
- Enrollment/mock payment/learning/progress.
- Messaging/tickets/notifications.
- Admin/users/courses/audit.

Neu tiep tuc them feature moi ngay, production risk se tang:

- Upload hien chu yeu la URL-based, chua co file validation/storage metadata.
- Env co `GRAPHQL_DEPTH_LIMIT`, `GRAPHQL_COMPLEXITY_LIMIT`, `RATE_LIMIT_*`, `UPLOAD_*` nhung implementation chua day du.
- CSRF helper co san nhung can enforce dong bo.
- Observability moi co requestId/health/ready/log basic, chua co duration/operation metrics.

Sprint 7 la lop "lam chac san" truoc Sprint 8 UAT.

---

## 2.1 Decisions Locked

| Decision | Final choice | Rationale |
| -------- | ------------ | --------- |
| Upload provider | Cloudinary | Phu hop MVP media, co image/video hosting, de demo hon object storage raw |
| Upload architecture | Browser -> Backend REST -> Cloudinary | Backend kiem tra auth/RBAC/CSRF/type/size/magic bytes truoc khi file vao provider |
| Direct unsigned upload | Khong dung trong Sprint 7 | De tranh client bypass validation va policy |
| Local provider | Chi la test/offline fallback | Production path uu tien Cloudinary |
| CSRF | Bat voi cookie mode khi `CSRF_ENABLED=true` | Bao ve mutation/upload; bearer token smoke van khong can CSRF |
| Rate limit | In-memory baseline trong Sprint 7 | Du cho MVP/test; Redis/WAF la deployment future |
| GraphQL introspection | Dev/test bat, production tat mac dinh | Giam schema exposure |
| Manual URL fallback | Giu tam thoi | Tranh break data/flow cu trong Sprint 7 |

---

## 3. BA Traceability

| BA item | Sprint 7 coverage |
| ------- | ----------------- |
| `SEC-UP-001..007` | Upload avatar/thumbnail/video size, MIME, magic bytes, random storage key, cleanup |
| `SEC-GQL-002..009` | Introspection config, depth/cost limit, pagination cap, safe errors |
| `SEC-SESS-001..005` | Cookie/CSRF enforcement and session safety tests |
| `SEC-007` | Admin/security/upload reject actions audit/logged where relevant |
| Deployment 11.0 | Stateless backend, REST upload route, storage abstraction |
| Security Backup 11.5 | Upload security, secret hygiene, backup/retention direction |
| Monitoring 11.6 | Structured logs, metrics catalogue, runbook evidence |
| Database Deployment 11.3 | Upload indexes, cleanup strategy, migration/index evidence |

---

## 4. Sprint Scope

### 4.1 Backend Scope

| Area | Deliverable |
| ---- | ----------- |
| Upload data model | `UploadAsset` model with metadata, status, ownership, target link and indexes |
| Storage abstraction | Cloudinary provider implemented as primary; local provider kept for tests/offline fallback |
| REST upload routes | `/upload/avatar`, `/upload/course-thumbnail`, `/upload/lesson-video`, `/upload/lesson-thumbnail` |
| Validation | Extension + MIME + magic bytes + max size per usage type |
| Link lifecycle | Profile/course/lesson update links asset when URL/storage key is used |
| Cleanup job | `job:cleanup:uploads` dry-run/apply for orphan/expired upload |
| Security middleware | Rate limit, CSRF for cookie mode, security headers |
| GraphQL guard | Depth/cost/pagination max and production introspection behavior |
| Observability | Request logging with duration, route/operation, safe user fields; `/metrics` baseline |
| Tests | Upload/security/CSRF/rate-limit/GraphQL-abuse integration tests |

### 4.2 Frontend Scope

| Area | Deliverable |
| ---- | ----------- |
| Upload client | Shared upload API client using `XMLHttpRequest` for progress |
| Avatar upload | Profile form supports file picker, preview, upload progress, error |
| Course thumbnail upload | Instructor course form supports thumbnail upload |
| Lesson video upload | Video lesson editor supports video file upload and thumbnail upload |
| Security headers/client | CSRF header support for cookie mode upload/API call |
| UI states | Loading/progress/success/rejected/cancel/retry states |
| Tests | Component tests for file validation, progress UI, error mapping |

### 4.3 DevOps / QA Scope

| Area | Deliverable |
| ---- | ----------- |
| Env docs | `.env.example` reviewed for upload/security/rate-limit/CSRF |
| Evidence | Automated lint/test/build; seed/smoke; security abuse tests |
| Manual smoke | Upload avatar, thumbnail, video, reject wrong file, rate limit/depth/CSRF |
| Runbook | Upload fail, high error rate, cleanup job fail, restore/rollback notes |

---

## 5. Out Of Scope

| Item | Reason | Future |
| ---- | ------ | ------ |
| S3/Azure Blob adapter | Cloudinary da duoc chon cho MVP | Future only if doi provider |
| Malware scanning integration | Provider/policy not selected | Pre-production hardening |
| CDN signed URL full implementation | Depends storage provider | Deployment sprint |
| Full Prometheus/OpenTelemetry stack | Too broad for Sprint 7 | Sprint 8/production infra |
| Real WAF | Cloud provider dependent | Deployment sprint |

---

## 6. Definition Of Ready

Before coding Sprint 7:

- [ ] Sprint 6 branch/worktree is stable enough to build.
- [ ] `.env` has valid MongoDB Atlas/dev DB.
- [x] Upload provider decision accepted: Cloudinary primary, local fallback for tests.
- [x] File limits accepted: avatar 2MB, image 5MB, video 500MB.
- [ ] Cloudinary dev credentials available in local `.env` before live smoke.
- [ ] REST upload endpoint naming accepted.
- [ ] Backend and frontend commands pass before first Sprint 7 code change.

---

## 7. Definition Of Done

Sprint 7 is done when:

- [ ] Upload REST endpoints pass positive/negative tests.
- [ ] Upload metadata is persisted and linked to profile/course/lesson target.
- [ ] Orphan cleanup job has dry-run/apply tests.
- [ ] GraphQL depth/cost/pagination guard tests pass.
- [ ] Rate limit tests pass.
- [ ] CSRF enabled-mode tests pass.
- [ ] Frontend upload UI tests pass.
- [ ] Backend `lint/test/build` pass.
- [ ] Frontend `lint/test/build` pass.
- [ ] Manual smoke guide result is recorded in `Sprint Report.md`.
- [ ] Known deferred items have owner/target sprint.

---

## 8. Suggested Execution Order

| Day | Focus | Output |
| --- | ----- | ------ |
| Day 1 | Backend upload model + storage provider | `UploadAsset` model, Cloudinary/local providers, validation helpers |
| Day 2 | REST upload endpoints + link lifecycle | Upload avatar/thumbnail/video routes, auth/role checks, tests |
| Day 3 | Security middleware | rate limit, CSRF enforcement, GraphQL depth/cost/pagination tests |
| Day 4 | Frontend upload UX | profile/course/lesson upload components, progress/error states |
| Day 5 | Observability, cleanup jobs, closeout | metrics/logging, cleanup job, QA gates, manual smoke/report |

---

## 9. Demo Script

1. Login learner/admin/instructor with seed account.
2. Upload avatar in Profile and confirm avatar preview persists.
3. Login instructor and upload course thumbnail.
4. Create/edit video lesson and upload video file/thumbnail.
5. Try wrong file type and oversized file; verify rejection message.
6. Run GraphQL deep query abuse example; verify `QUERY_TOO_COMPLEX`.
7. Enable CSRF test mode and verify missing CSRF header is rejected for cookie mode.
8. Open `/ready` and `/metrics`; verify safe operational response.
9. Run orphan cleanup dry-run and show no unexpected delete.

---

## 10. Primary Risks

| Risk | Severity | Mitigation |
| ---- | -------- | ---------- |
| Video upload is heavy for local/test | High | Keep tests with small fixture; production 500MB documented but not test large binary in CI |
| Adding upload dependency needs install approval | Medium | Use minimal dependency set; request approval only when coding |
| Cloudinary credentials missing during coding | Medium | Implement local provider fallback and keep Cloudinary live smoke as manual evidence |
| CSRF enforcement breaks Apollo Sandbox | Medium | Enforce only cookie mode; bearer token remains for Sandbox/dev smoke |
| Rate limit flakes tests | Medium | Configurable test window and in-memory reset helper |
| GraphQL complexity over-blocks legitimate query | Medium | Start with depth limit + simple field cost, tune from tests |
