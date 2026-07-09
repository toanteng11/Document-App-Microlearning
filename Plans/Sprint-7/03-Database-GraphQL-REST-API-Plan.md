# Sprint 7 Database, GraphQL, REST API Plan

---

## 1. Objective

Define exact contracts before coding:

- New `upload_assets` collection.
- REST upload endpoints and response/error shape.
- GraphQL schema impact without breaking existing app.
- Security contracts for CSRF/rate-limit/depth/complexity.
- Job contracts for cleanup/retention dry-run.

Provider decision: Cloudinary is the primary media provider. Local storage is only a test/offline fallback.

---

## 2. Database: `upload_assets`

### 2.1 Collection Purpose

`upload_assets` tracks every accepted uploaded file. It is the evidence layer for:

- ownership
- storage provider/key
- file type/size/checksum
- target link
- cleanup status
- upload security investigation

### 2.2 Fields

| Field | Type | Required | Notes |
| ----- | ---- | -------- | ----- |
| `_id` | ObjectId | Yes | Mongo generated |
| `owner_id` | ObjectId | Yes | Ref `users` |
| `usage_type` | String | Yes | avatar/course_thumbnail/lesson_thumbnail/lesson_video |
| `provider` | String | Yes | local/cloudinary |
| `storage_key` | String | Yes | local key or Cloudinary public_id |
| `public_url` | String | Yes | URL saved into current GraphQL URL fields |
| `original_name` | String | Yes | sanitized metadata |
| `mime_type` | String | Yes | accepted MIME |
| `extension` | String | Yes | normalized extension |
| `size_bytes` | Number | Yes | actual size |
| `checksum_sha256` | String | Yes | hash of file content |
| `status` | String | Yes | uploaded/linked/orphaned/deleted/rejected |
| `linked_to_type` | String | No | user/course/lesson |
| `linked_to_id` | String | No | target id |
| `rejection_reason` | String | No | optional evidence |
| `created_at` | Date | Yes | timestamps |
| `updated_at` | Date | Yes | timestamps |
| `linked_at` | Date | No | when linked |
| `deleted_at` | Date | No | when deleted |

### 2.3 Indexes

| Index | Purpose |
| ----- | ------- |
| `{ storage_key: 1 } unique` | lookup and prevent collision |
| `{ owner_id: 1, created_at: -1 }` | user upload history |
| `{ usage_type: 1, status: 1, created_at: -1 }` | cleanup/filter |
| `{ linked_to_type: 1, linked_to_id: 1 }` | target link lookup |
| `{ status: 1, created_at: 1 }` | cleanup query |
| `{ checksum_sha256: 1 }` | duplicate/investigation |

### 2.4 Migration/Index Plan

1. Add model with indexes.
2. Tests create indexes in memory DB.
3. Dev/staging can rely on `createIndexes`.
4. Production should run controlled index script before traffic if collection grows.

---

## 3. REST Upload API

### 3.1 Endpoints

| Endpoint | Method | Auth | Role | Usage |
| -------- | ------ | ---- | ---- | ----- |
| `/upload/avatar` | POST | required | any active user | avatar |
| `/upload/course-thumbnail` | POST | required | instructor/admin | course_thumbnail |
| `/upload/lesson-thumbnail` | POST | required | instructor/admin | lesson_thumbnail |
| `/upload/lesson-video` | POST | required | instructor/admin | lesson_video |

### 3.2 Request

```http
POST /upload/avatar
Authorization: Bearer ACCESS_TOKEN
Content-Type: multipart/form-data
X-Request-Id: client-generated
X-CSRF-Token: required only in cookie mode when CSRF enabled

file=<binary>
```

Only one file is accepted. Extra files should be rejected.

### 3.3 Response

```json
{
  "asset": {
    "_id": "66...",
    "usage_type": "avatar",
    "mime_type": "image/png",
    "extension": "png",
    "size_bytes": 1000,
    "provider": "cloudinary",
    "public_url": "https://res.cloudinary.com/<cloud>/image/upload/...",
    "created_at": "2026-07-01T00:00:00.000Z"
  },
  "requestId": "req..."
}
```

Cloudinary-specific details stay internal to backend:

- `CLOUDINARY_API_SECRET` is never returned.
- `storage_key` stores Cloudinary `public_id`.
- `public_url` stores Cloudinary `secure_url`.
- Frontend keeps using `public_url` in existing GraphQL mutations.

### 3.4 Error Shape

```json
{
  "error": {
    "message": "Only JPG, PNG or WebP is allowed.",
    "code": "UPLOAD_INVALID_TYPE",
    "statusCode": 400,
    "requestId": "req...",
    "field": "file"
  }
}
```

### 3.5 Error Matrix

| Condition | HTTP | Code | Field/domainCode |
| --------- | ---- | ---- | ---------------- |
| No token | 401 | `UNAUTHENTICATED` | auth |
| Locked account | 403 | `FORBIDDEN` | `ACCOUNT_LOCKED` |
| Role forbidden | 403 | `FORBIDDEN` | `ROLE_REQUIRED` |
| Missing file | 400 | `UPLOAD_FILE_REQUIRED` | file |
| Multiple files | 400 | `UPLOAD_TOO_MANY_FILES` | file |
| Too large | 413 | `UPLOAD_FILE_TOO_LARGE` | file |
| Extension invalid | 400 | `UPLOAD_INVALID_TYPE` | extension |
| MIME invalid | 400 | `UPLOAD_INVALID_TYPE` | mime |
| Magic bytes invalid | 400 | `UPLOAD_INVALID_TYPE` | magic |
| Storage write fail | 500 | `UPLOAD_STORAGE_FAILED` | storage |
| CSRF invalid | 403 | `FORBIDDEN` | `CSRF_INVALID` |
| Rate limited | 429 | `RATE_LIMITED` | rate_limit |

---

## 4. GraphQL Impact

Sprint 7 should keep existing GraphQL domain inputs stable:

| Existing mutation | Existing field used |
| ----------------- | ------------------- |
| `updateMyProfile` | `avatar_url` |
| `createCourse/updateCourse` | `thumbnail_url` |
| `createLesson/updateLesson` | `content.video_url`, `content.thumbnail_url` |

No required breaking schema change.

Optional future fields:

```graphql
avatar_asset_id
thumbnail_asset_id
video_asset_id
```

Do not add these unless implementation needs it; prefer link-by-url for Sprint 7.

### 4.1 Optional Admin Query

Not required for Sprint 7 UI, but backend can expose later:

```graphql
getUploadAssetById(id: ID!): UploadAsset
getMyUploadAssets(pagination: PaginationInput): UploadAssetListResult!
```

Leave out unless needed for debugging/admin UI.

---

## 5. GraphQL Security Contract

### 5.1 Depth Limit

| Env | Default |
| --- | ------- |
| Local/dev | 8 |
| Test | 8 |
| Staging/prod | 8 or stricter after smoke |

Reject response:

```json
{
  "errors": [
    {
      "message": "GraphQL query is too deep.",
      "extensions": {
        "code": "QUERY_TOO_COMPLEX",
        "statusCode": 400,
        "domainCode": "GRAPHQL_DEPTH_LIMIT"
      }
    }
  ]
}
```

### 5.2 Complexity Limit

Default from `GRAPHQL_COMPLEXITY_LIMIT`.

Minimum expected tests:

- normal dashboard query passes
- course detail query passes
- intentionally broad nested query fails

### 5.3 Pagination Cap

All `PaginationInput.limit` normalization must cap or reject above 100.

Recommended behavior: reject `limit > 100` with `BAD_USER_INPUT` to make client bug visible.

---

## 6. CSRF Contract

| Auth mode | Query | Mutation | REST upload |
| --------- | ----- | -------- | ----------- |
| Anonymous | allowed only public queries | normal auth error | auth error |
| Bearer | no CSRF required | no CSRF required | no CSRF required |
| Cookie + CSRF disabled | no CSRF required | no CSRF required | no CSRF required |
| Cookie + CSRF enabled | no CSRF required | `X-CSRF-Token` required | `X-CSRF-Token` required |

Error:

```json
{
  "extensions": {
    "code": "FORBIDDEN",
    "domainCode": "CSRF_INVALID"
  }
}
```

---

## 7. Rate Limit Contract

| Group | Key | Limit source | Error |
| ----- | --- | ------------ | ----- |
| public | IP | `RATE_LIMIT_PUBLIC` | 429 |
| auth | IP + operation | `RATE_LIMIT_AUTH` | 429 |
| upload | userId + endpoint | constant/env | 429 |
| admin-sensitive | userId + operation | constant/env | 429 |

Response headers:

| Header | Meaning |
| ------ | ------- |
| `Retry-After` | seconds until retry |
| `X-RateLimit-Limit` | current limit |
| `X-RateLimit-Remaining` | remaining count |

---

## 8. Job Contracts

### 8.1 Upload Cleanup

Command:

```powershell
npm run job:cleanup:uploads -- --mode=dry-run
npm run job:cleanup:uploads -- --mode=apply
```

Output:

```json
{
  "mode": "dry-run",
  "matched": 3,
  "deleted": 0,
  "failed": 0
}
```

### 8.2 Audit Retention Dry-Run

Command:

```powershell
npm run job:audit-retention -- --mode=dry-run
```

Sprint 7 should not delete audit logs by default.

---

## 9. API Acceptance Checklist

- [ ] `upload_assets` model/indexes implemented.
- [ ] REST upload endpoints exist and return consistent shape.
- [ ] Cloudinary provider is implemented and covered by mocked provider tests.
- [ ] Local fallback provider remains available for automated tests.
- [ ] Upload errors use stable code/status/requestId.
- [ ] Existing GraphQL URL fields remain backward-compatible.
- [ ] Profile/course/lesson services link uploaded asset by URL.
- [ ] CSRF contract is tested.
- [ ] Rate limit contract is tested.
- [ ] GraphQL depth/complexity contract is tested.
- [ ] Pagination cap is tested.
- [ ] Cleanup job dry-run/apply contract is tested.
