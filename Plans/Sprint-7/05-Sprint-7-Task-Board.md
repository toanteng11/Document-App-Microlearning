# Sprint 7 Task Board - Upload, Security Hardening & Observability

---

## 1. Status Legend

| Status | Meaning |
| ------ | ------- |
| `Todo` | Chua bat dau |
| `In Progress` | Dang code/test |
| `Review` | Can review/test lai |
| `Done` | Da pass acceptance criteria va co evidence |
| `Blocked` | Bi chan, can ghi ly do |

---

## 2. Backend Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| BE-S7-01 | P0 | Add `UploadAsset` model and indexes | Existing DB setup | Model fields/indexes match `03`; tests compile | Done |
| BE-S7-02 | P0 | Add upload constants/types/validation | BE-S7-01 | usage type, extension, MIME, size and magic bytes validation tested | Done |
| BE-S7-03 | P0 | Add storage provider interface + Cloudinary/local providers | BE-S7-02 | Cloudinary provider mocked tests pass; local provider supports tests/offline fallback | Done |
| BE-S7-04 | P0 | Add REST upload routes | BE-S7-02, BE-S7-03 | avatar/course/lesson endpoints return standard response | Done |
| BE-S7-05 | P0 | Add upload auth/role/CSRF checks | BE-S7-04 | anon/learner/cookie-no-CSRF negative tests pass | Done |
| BE-S7-06 | P0 | Link upload assets to profile/course/lesson updates | BE-S7-04 | asset status becomes linked and target fields set | Done |
| BE-S7-07 | P0 | Add upload cleanup job | BE-S7-01, BE-S7-03 | dry-run/apply tests pass | Done |
| BE-S7-08 | P0 | Add rate limit middleware | env rate vars | threshold and headers tested | Done |
| BE-S7-09 | P0 | Enforce GraphQL depth limit | schema validation | deep query rejected with stable code | Done |
| BE-S7-10 | P0 | Enforce GraphQL complexity limit | schema validation | high-cost query rejected, normal query passes | Done |
| BE-S7-11 | P0 | Enforce pagination cap | existing pagination helpers | limit > 100 rejected or capped consistently | Done |
| BE-S7-12 | P0 | Enforce CSRF for cookie-mode mutations | existing `requireCsrf` | cookie mutation no header rejected, bearer works | Done |
| BE-S7-13 | P1 | Add security headers middleware | app setup | headers present in REST responses | Done |
| BE-S7-14 | P1 | Add request logging with duration | requestId middleware | route/status/duration logged without secrets | Done |
| BE-S7-15 | P1 | Add `/metrics` safe endpoint | counters service | metrics has safe counters and no PII | Done |
| BE-S7-16 | P1 | Add audit retention dry-run job | audit logs | dry-run reports count, does not delete | Done |
| BE-S7-17 | P0 | Backend Sprint 7 tests | BE-S7-01..16 | upload/security/observability tests pass | Done |
| BE-S7-18 | P0 | Backend closeout evidence | BE-S7-17 | lint/test/build pass; cleanup/audit dry-run and live backend smoke recorded | Done |

---

## 3. Frontend Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| FE-S7-01 | P0 | Add upload types/client/error mapper | REST contract stable | upload client sends file, progress and maps errors | Done |
| FE-S7-02 | P0 | Add `useFileUpload` hook | FE-S7-01 | idle/uploading/success/error/cancel states tested | Done |
| FE-S7-03 | P0 | Add shared `FileUploadField` | FE-S7-02 | validation/progress/preview/error states render | Done |
| FE-S7-04 | P0 | Integrate avatar upload in Profile | FE-S7-03 | uploaded avatar URL saved in profile form | Done |
| FE-S7-05 | P0 | Integrate course thumbnail upload | FE-S7-03 | uploaded thumbnail URL saved in course form | Done |
| FE-S7-06 | P0 | Integrate lesson video upload | FE-S7-03 | uploaded video URL saved in video lesson form | Done |
| FE-S7-07 | P1 | Integrate lesson thumbnail upload | FE-S7-03 | uploaded thumbnail URL saved in lesson form | Done |
| FE-S7-08 | P0 | Add CSRF cookie/header helper | FE-S7-01 | REST upload and GraphQL request include token when present | Done |
| FE-S7-09 | P0 | Add frontend upload tests | FE-S7-01..08 | component/hook tests pass | Done |
| FE-S7-10 | P1 | Responsive polish for upload UI | FE-S7-03..07 | file names/progress/buttons do not overlap | Done |
| FE-S7-11 | P0 | Frontend closeout evidence | FE-S7-09 | lint/test/build pass | Done |

---

## 4. Database / API Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| API-S7-01 | P0 | Verify upload REST contract | BE-S7-04 | endpoints and error shape documented/implemented | Done |
| API-S7-02 | P0 | Verify `upload_assets` indexes | BE-S7-01 | indexes match `03` | Done |
| API-S7-03 | P0 | Verify link-by-url lifecycle | BE-S7-06 | no breaking GraphQL schema change | Done |
| API-S7-04 | P0 | Verify CSRF/rate/depth/complexity error codes | BE-S7-08..12 | tests assert stable codes | Done |
| API-S7-05 | P1 | Update `.env.example` security/upload docs | env changes | no real secret committed | Done |
| API-S7-06 | P1 | Document Cloudinary provider configuration | storage abstraction | Cloudinary env/security rules recorded; S3/Azure marked future only | Done |

---

## 5. QA / DevOps Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| QA-S7-01 | P0 | Backend lint/test/build | BE-S7-17 | All pass | Done |
| QA-S7-02 | P0 | Frontend lint/test/build | FE-S7-09 | All pass | Done |
| QA-S7-03 | P0 | Upload smoke | BE/FE upload | avatar/thumbnail/video positive and negative pass | Done |
| QA-S7-04 | P0 | Security smoke | security middleware | CSRF/rate/depth tests pass | Done |
| QA-S7-05 | P1 | Observability smoke | logs/metrics | health/ready/metrics/log evidence recorded | Done |
| QA-S7-06 | P1 | Cleanup dry-run smoke | cleanup job | dry-run output recorded | Done |
| QA-S7-07 | P1 | Regression Sprint 0-6 | QA-S7-01..04 | critical prior flows still pass | Done |
| OPS-S7-01 | P1 | Update Sprint Report | QA-S7 evidence | evidence/deferred items recorded | Done |
| OPS-S7-02 | P1 | Handoff Sprint 8 notes | OPS-S7-01 | UAT/release gaps recorded | Done |

---

## 6. Daily Execution Order

### Day 1 - Upload Foundation

1. Create `UploadAsset` model and indexes.
2. Add upload constants/types/validation.
3. Add Cloudinary provider and local fallback provider.
4. Add focused unit tests for validation and provider.

### Day 2 - Upload API

1. Add REST routes and multipart parser.
2. Add auth/role/CSRF checks.
3. Add positive/negative integration tests.
4. Add link-by-url lifecycle for profile/course/lesson.

### Day 3 - Security Hardening

1. Add rate limit middleware.
2. Add GraphQL depth/complexity validation.
3. Enforce pagination cap.
4. Add CSRF mutation wrapper/tests.

### Day 4 - Frontend Upload UX

1. Add upload client/hook/components.
2. Integrate profile avatar.
3. Integrate course thumbnail.
4. Integrate lesson video/thumbnail.
5. Add frontend tests.

### Day 5 - Observability, Jobs, Closeout

1. Add request logging and metrics endpoint.
2. Add upload cleanup job and audit retention dry-run.
3. Run all closeout commands.
4. Run manual smoke.
5. Complete report and Sprint 8 handoff.

---

## 7. Exit Checklist

- [x] All P0 backend tasks Done.
- [x] All P0 frontend tasks Done.
- [x] All P0 API/database tasks Done.
- [x] All P0 QA tasks Done.
- [x] Upload smoke executed.
- [x] Security smoke executed.
- [x] Cleanup dry-run evidence recorded.
- [x] Regression Sprint 0-6 checked.
- [x] Deferred items recorded.
- [x] Sprint 8 handoff notes recorded.
