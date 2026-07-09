# Sprint 7 Backend Plan - Upload, Security & Observability

---

## 1. Objective

Implement backend hardening required for production baseline:

- Secure REST upload pipeline.
- Upload metadata and lifecycle management.
- GraphQL abuse protection.
- Rate limit and CSRF enforcement.
- Structured operational logging and metrics.
- Cleanup/retention jobs with evidence.

---

## 2. Current Backend Baseline

| Existing item | Status | Sprint 7 action |
| ------------- | ------ | --------------- |
| `env.UPLOAD_PROVIDER`, image/video limits | Exists | Use and extend with avatar limit if needed |
| Cloudinary choice | Chosen by owner | Implement provider and env validation without exposing secret to frontend |
| `Backend/src/modules/upload/README.md` | Placeholder | Build real module |
| `/health`, `/ready` | Exists | Keep and add `/metrics` baseline |
| requestId middleware | Exists | Add request duration/route logging |
| CSRF helper `requireCsrf` | Exists | Enforce in GraphQL mutations and REST upload cookie mode |
| `GRAPHQL_DEPTH_LIMIT`, `GRAPHQL_COMPLEXITY_LIMIT` | Exists in env | Implement validation rules |
| `RATE_LIMIT_PUBLIC`, `RATE_LIMIT_AUTH` | Exists in env | Implement middleware |
| Audit log | Exists from Sprint 6 | Record security/upload rejection only when useful and safe |

---

## 3. Backend Files To Add Or Update

| Path | Action | Purpose |
| ---- | ------ | ------- |
| `src/models/UploadAsset.model.ts` | Add | Upload metadata collection |
| `src/modules/upload/upload.constants.ts` | Add | Usage types, allowed MIME/extensions, max sizes |
| `src/modules/upload/upload.types.ts` | Add | Service/router DTOs |
| `src/modules/upload/upload.validation.ts` | Add | File name, MIME, extension, magic bytes validation |
| `src/modules/upload/storage.provider.ts` | Add | Provider interface |
| `src/modules/upload/local-storage.provider.ts` | Add | Local dev storage implementation |
| `src/modules/upload/cloudinary-storage.provider.ts` | Add | Cloudinary provider implementation |
| `src/modules/upload/upload.service.ts` | Add | Auth, validation, save file, create asset, link asset |
| `src/modules/upload/upload.routes.ts` | Add | REST multipart routes |
| `src/modules/upload/upload-cleanup.job.ts` | Add | Orphan cleanup dry-run/apply |
| `src/middlewares/rateLimit.middleware.ts` | Add | IP/user/route in-memory limiter baseline |
| `src/middlewares/securityHeaders.middleware.ts` | Add | Basic headers if not using `helmet` |
| `src/middlewares/requestLogging.middleware.ts` | Add | Structured request log with duration |
| `src/graphql/security/depthLimit.ts` | Add | GraphQL depth rule |
| `src/graphql/security/complexityLimit.ts` | Add | GraphQL complexity rule |
| `src/graphql/schema.ts` | Update | Add validation rules, production introspection behavior |
| `src/app/createApp.ts` | Update | Mount security/logging/rate/upload routes |
| `src/app/routes.ts` | Update | Add `/metrics` minimal endpoint |
| `src/modules/users/profile.service.ts` | Update | Link avatar asset by URL/storage key |
| `src/modules/courses/course.service.ts` | Update | Link thumbnail asset by URL/storage key |
| `src/modules/lessons/lesson.service.ts` | Update | Link video/thumbnail asset by URL/storage key |
| `package.json` | Update | Add scripts `job:cleanup:uploads`, maybe upload dependencies |
| `.env.example` | Update | Upload/security/rate-limit defaults and warnings |
| `tests/integration/upload-security.test.ts` | Add | Upload and security integration tests |
| `tests/integration/graphql-security.test.ts` | Add | Depth/cost/rate/CSRF tests |

---

## 4. Upload Module Design

### 4.0 Provider Decision

Cloudinary is the primary provider for Sprint 7.

Rules:

- Frontend never receives Cloudinary API secret.
- Frontend uploads binary file to backend REST upload endpoint.
- Backend authenticates, authorizes, validates file size/type/magic bytes, then uploads to Cloudinary.
- Backend stores Cloudinary `public_id`, `secure_url`, resource type and metadata in `upload_assets`.
- Local provider remains available for automated tests and offline development.
- If `UPLOAD_PROVIDER=cloudinary`, missing Cloudinary env must fail fast at startup or upload service initialization.

Required env variables:

| Env | Required when | Notes |
| --- | ------------- | ----- |
| `UPLOAD_PROVIDER=cloudinary` | Cloudinary mode | provider switch |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary mode | not secret but do not hard-code |
| `CLOUDINARY_API_KEY` | Cloudinary mode | platform secret/env |
| `CLOUDINARY_API_SECRET` | Cloudinary mode | secret, never sent to frontend |
| `CLOUDINARY_UPLOAD_FOLDER` | Optional | default `microlearning/{environment}` |
| `CLOUDINARY_SECURE_URL_ONLY` | Optional | default true |

### 4.1 Upload Usage Types

| Usage | Endpoint | Actor | Max size | Allowed |
| ----- | -------- | ----- | -------- | ------- |
| `avatar` | `POST /upload/avatar` | authenticated user | 2MB | jpg, png, webp |
| `course_thumbnail` | `POST /upload/course-thumbnail` | instructor/admin | 5MB | jpg, png, webp |
| `lesson_thumbnail` | `POST /upload/lesson-thumbnail` | instructor/admin | 5MB | jpg, png, webp |
| `lesson_video` | `POST /upload/lesson-video` | instructor/admin | 500MB | mp4, webm |

### 4.2 Validation Pipeline

Each upload must run this order:

1. Authenticate user.
2. Apply rate limit for upload route.
3. If cookie auth and CSRF enabled, require `x-csrf-token`.
4. Parse multipart with one field named `file`.
5. Enforce size limit before saving permanent asset.
6. Normalize original filename for metadata only.
7. Derive extension from original name.
8. Check extension allowlist.
9. Check declared MIME allowlist.
10. Read first bytes and validate magic bytes.
11. Generate random storage key.
12. Write file to Cloudinary or local fallback storage provider.
13. Create `UploadAsset` with status `uploaded`.
14. Return public/local URL plus metadata.

### 4.3 Magic Bytes Baseline

| Type | Magic bytes |
| ---- | ----------- |
| JPEG | `FF D8 FF` |
| PNG | `89 50 4E 47 0D 0A 1A 0A` |
| WebP | `RIFF....WEBP` |
| MP4 | `....ftyp` near offset 4 |
| WebM | EBML header `1A 45 DF A3` |

If a valid production library such as `file-type` is added during coding, prefer library detection over custom byte parsing.

### 4.4 Storage Key Rule

Never use user filename as storage key.

Recommended format:

```text
uploads/{environment}/{usage}/{yyyy}/{mm}/{ownerId}/{uuid}.{ext}
```

Example:

```text
uploads/development/avatar/2026/07/64f.../8b41...c9.webp
```

### 4.5 Cloudinary Provider

Cloudinary provider stores files with `public_id` based on generated storage key.

Rules:

- Use authenticated server-side Cloudinary upload.
- Use `resource_type=image` for avatar/thumbnail and `resource_type=video` for lesson video.
- Use `secure_url` as `public_url`.
- Store Cloudinary `public_id` as `storage_key`.
- Do not use unsigned upload presets in Sprint 7.
- Apply folder convention:

```text
microlearning/{environment}/{usage}/{yyyy}/{mm}/{ownerId}/{uuid}
```

### 4.6 Local Provider

Local provider stores files under:

```text
Backend/storage/uploads/
```

Rules:

- Directory is gitignored.
- Return URL through `/uploads/*` static route only for local/dev.
- Production-like smoke should use Cloudinary.
- Local path is never returned as a secret/internal absolute path.

---

## 5. UploadAsset Model

Fields:

| Field | Type | Required | Notes |
| ----- | ---- | -------- | ----- |
| `_id` | ObjectId | Yes | Mongo generated |
| `owner_id` | ObjectId | Yes | User who uploaded |
| `usage_type` | String | Yes | avatar/course_thumbnail/lesson_thumbnail/lesson_video |
| `provider` | String | Yes | local/cloudinary |
| `storage_key` | String | Yes | Local key or Cloudinary public_id |
| `public_url` | String | Yes | Local public URL or provider URL |
| `original_name` | String | Yes | Metadata only, sanitized length |
| `mime_type` | String | Yes | Detected/accepted MIME |
| `extension` | String | Yes | normalized extension |
| `size_bytes` | Number | Yes | Actual size |
| `checksum_sha256` | String | Yes | Integrity/dedupe evidence |
| `status` | String | Yes | uploaded/linked/orphaned/deleted/rejected |
| `linked_to_type` | String | No | user/course/lesson |
| `linked_to_id` | String | No | target id |
| `rejection_reason` | String | No | only for rejected metadata if persisted |
| `created_at` | Date | Yes | default now |
| `updated_at` | Date | Yes | timestamps |
| `linked_at` | Date | No | when linked |
| `deleted_at` | Date | No | when cleanup deletes |

Indexes:

| Index | Purpose |
| ----- | ------- |
| `{ owner_id: 1, created_at: -1 }` | user upload history |
| `{ usage_type: 1, status: 1, created_at: -1 }` | cleanup/filter |
| `{ storage_key: 1 } unique | safe lookup |
| `{ linked_to_type: 1, linked_to_id: 1 }` | target asset lookup |
| `{ status: 1, created_at: 1 }` | orphan cleanup |

---

## 6. Link Lifecycle

Because existing GraphQL inputs already store URL fields, Sprint 7 should avoid a large breaking schema change.

Recommended link strategy:

1. Upload returns `public_url` and `asset._id`.
2. Frontend writes `public_url` into existing mutation fields:
   - `avatar_url`
   - `thumbnail_url`
   - video lesson `video_url`
3. Backend update service detects whether URL belongs to an uploaded asset.
4. If yes, call:

```text
linkUploadAssetByUrl(publicUrl, targetType, targetId, context)
```

5. Old linked asset for same target/usage can become `orphaned`.
6. Cleanup job deletes orphaned assets after grace period.

This keeps current GraphQL contract stable while still giving backend metadata control.

---

## 7. REST Upload Contract

### 7.1 Request

```http
POST /upload/avatar
Authorization: Bearer <token>
X-CSRF-Token: <token-if-cookie-mode>
Content-Type: multipart/form-data

file=<binary>
```

### 7.2 Response

```json
{
  "asset": {
    "_id": "asset_id",
    "usage_type": "avatar",
    "mime_type": "image/webp",
    "size_bytes": 12345,
    "public_url": "http://localhost:4000/uploads/..."
  },
  "requestId": "req_id"
}
```

### 7.3 Error Codes

| Case | HTTP | Code |
| ---- | ---- | ---- |
| No auth | 401 | `UNAUTHENTICATED` |
| Wrong role | 403 | `FORBIDDEN` |
| Missing file | 400 | `UPLOAD_FILE_REQUIRED` |
| Too large | 413 | `UPLOAD_FILE_TOO_LARGE` |
| Bad extension/MIME/magic | 400 | `UPLOAD_INVALID_TYPE` |
| Storage failure | 500 | `UPLOAD_STORAGE_FAILED` |
| Rate limited | 429 | `RATE_LIMITED` |
| CSRF invalid | 403 | `FORBIDDEN` / `CSRF_INVALID` domainCode |

Use existing error response shape where possible:

```json
{
  "error": {
    "message": "Safe message",
    "code": "UPLOAD_INVALID_TYPE",
    "statusCode": 400,
    "requestId": "..."
  }
}
```

---

## 8. Security Middleware

### 8.1 Rate Limit

Baseline implementation:

| Bucket | Suggested limit | Key |
| ------ | --------------- | --- |
| Public GraphQL queries | `RATE_LIMIT_PUBLIC` per 15 min | IP |
| Auth mutations | `RATE_LIMIT_AUTH` per 15 min | IP + operation |
| Upload | 20 per 15 min | userId + route |
| Admin mutations | 60 per 15 min | userId + operation |

Implementation path:

1. Add in-memory limiter for local/MVP.
2. Expose reset helper for tests.
3. Document Redis/WAF replacement for production scale.
4. Add `Retry-After` header.

### 8.2 CSRF

Rules:

- If auth mode is bearer token, CSRF is not required.
- If auth mode is cookie and `CSRF_ENABLED=true`, mutation/upload must require `x-csrf-token` matching cookie.
- Query operations should not require CSRF.
- Apollo Sandbox can keep using bearer token for manual smoke.
- Default dev value can remain `CSRF_ENABLED=false`, but tests must run with `CSRF_ENABLED=true`.

Implementation options:

1. Add resolver wrapper to require CSRF for all mutations except login/register/forgot/reset/refresh if needed.
2. Add upload route CSRF middleware.
3. Add tests with `CSRF_ENABLED=true`.

### 8.3 Security Headers

Set baseline headers:

| Header | Value |
| ------ | ----- |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `no-referrer` or `strict-origin-when-cross-origin` |
| `Permissions-Policy` | conservative defaults |
| `Content-Security-Policy` | document in frontend deployment; API can use minimal |

Use `helmet` if dependency install is accepted. Otherwise add small middleware.

---

## 9. GraphQL Abuse Protection

### 9.1 Depth Limit

Use `env.GRAPHQL_DEPTH_LIMIT`, default 8.

Reject with:

```json
{
  "extensions": {
    "code": "QUERY_TOO_COMPLEX",
    "statusCode": 400,
    "domainCode": "GRAPHQL_DEPTH_LIMIT"
  }
}
```

### 9.2 Complexity Limit

Use `env.GRAPHQL_COMPLEXITY_LIMIT`, default 1000.

Baseline cost:

| Field kind | Cost |
| ---------- | ---- |
| scalar | 1 |
| object | 2 |
| list | 10 * requested limit or default limit |
| nested list | cumulative |

Sprint 7 can implement a simple estimator first; refine later if real traffic requires it.

### 9.3 Pagination Cap

All list pagination limit must cap at 100.

Update normalization helpers if any module allows unlimited or high limit.

---

## 10. Observability

### 10.1 Request Logging

Log at request completion:

| Field | Required |
| ----- | -------- |
| `requestId` | yes |
| `method` | yes |
| `route` | yes |
| `operationName` | GraphQL only |
| `statusCode` | yes |
| `durationMs` | yes |
| `userId` | if auth, never email |
| `role` | if auth |
| `errorCode` | if error |

Do not log:

- password
- token
- cookie
- raw file content
- reset token
- full MongoDB URI

### 10.2 Metrics Endpoint

Add `/metrics` minimal JSON for MVP:

```json
{
  "service": "microlearning-api",
  "uptime": 123,
  "requests": {
    "total": 100,
    "errors": 2
  },
  "upload": {
    "accepted": 10,
    "rejected": 1
  },
  "rateLimit": {
    "rejected": 0
  }
}
```

Do not expose sensitive data.

### 10.3 Job Logging

Cleanup/retention jobs log:

- `jobName`
- `mode`: dry-run/apply
- `matched`
- `deleted`
- `failed`
- duration

---

## 11. Cleanup Jobs

### 11.1 Upload Orphan Cleanup

Script:

```powershell
npm run job:cleanup:uploads -- --mode=dry-run
npm run job:cleanup:uploads -- --mode=apply
```

Rules:

- Uploaded but not linked after grace period -> orphan candidate.
- Orphaned and older than retention -> delete storage object + mark `deleted`.
- Default dry-run only.
- Apply mode requires explicit flag.

### 11.2 Audit Retention Dry-Run

Sprint 7 should at least document/dry-run audit retention:

```powershell
npm run job:audit-retention -- --mode=dry-run
```

Do not delete audit logs in Sprint 7 unless BA retention policy is approved.

---

## 12. Backend Test Plan

| Test | Expected |
| ---- | -------- |
| Upload valid avatar | 200, asset persisted, random key |
| Upload valid course thumbnail as instructor | 200 |
| Upload valid video as instructor | 200 with video MIME |
| Learner upload course thumbnail | 403 |
| Missing file | 400 |
| Oversized file | 413 |
| Wrong extension | 400 |
| MIME spoof | 400 |
| Bad magic bytes | 400 |
| Upload key not original filename | pass assertion |
| Profile update links avatar asset | asset status linked |
| Course update links thumbnail asset | asset status linked |
| Lesson update links video asset | asset status linked |
| Cleanup dry-run does not delete | storage and DB unchanged |
| Cleanup apply deletes eligible orphan | asset status deleted |
| Rate limit exceeded | 429 with Retry-After |
| Cookie mutation without CSRF | 403 |
| Bearer mutation with CSRF enabled | allowed if token valid |
| Deep GraphQL query | rejected |
| High-complexity query | rejected |
| Pagination above 100 | capped or rejected by contract |
| Production internal error | no stack trace |

---

## 13. Backend Acceptance Checklist

- [ ] Upload endpoints implemented and mounted before 404 middleware.
- [ ] UploadAsset model/indexes implemented.
- [ ] Local storage provider writes and deletes files safely.
- [ ] Cloudinary provider writes and deletes files when Cloudinary env is configured.
- [ ] File validation includes extension, MIME and magic bytes.
- [ ] Size limit is enforced per usage type.
- [ ] Auth/role checks protect upload endpoints.
- [ ] CSRF protects cookie-mode upload/mutation.
- [ ] Rate limit middleware works and is testable.
- [ ] GraphQL depth/cost validation works.
- [ ] Pagination max limit is enforced.
- [ ] Structured request logs avoid secrets.
- [ ] `/metrics` returns safe baseline metrics.
- [ ] Cleanup job has dry-run/apply.
- [ ] Backend lint/test/build pass.
