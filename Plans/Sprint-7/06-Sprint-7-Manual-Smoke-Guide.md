# Sprint 7 Manual Smoke Guide - Upload, Security & Observability

---

## 1. Purpose

Use this guide after Sprint 7 backend/frontend code is implemented. It verifies upload, security hardening and observability behavior against BA production-readiness requirements.

---

## 2. Prerequisites

Backend:

```powershell
cd Backend
npm run dev
```

Frontend:

```powershell
cd Frontend
npm run dev
```

Expected:

- Backend GraphQL: `http://localhost:4000/graphql`
- Backend REST: `http://localhost:4000`
- Frontend: `http://localhost:5173`

Recommended seed:

```powershell
cd Backend
npm run seed:sprint6
```

Cloudinary env for live upload smoke must exist only in `Backend/.env`:

```text
UPLOAD_PROVIDER=cloudinary
CLOUDINARY_CLOUD_NAME=<your_cloud_name>
CLOUDINARY_API_KEY=<your_api_key>
CLOUDINARY_API_SECRET=<your_api_secret>
CLOUDINARY_UPLOAD_FOLDER=microlearning/development
CLOUDINARY_SECURE_URL_ONLY=true
```

Security rule:

- Do not paste Cloudinary secret into frontend env.
- Do not commit real Cloudinary secret to `.env.example` or documentation.
- Local upload provider is only for automated tests/offline fallback.

Accounts:

| Actor | Purpose |
| ----- | ------- |
| Learner | avatar upload |
| Instructor | course thumbnail and lesson video upload |
| Admin | admin regression and audit/security check |

---

## 3. Upload Fixture Files

Prepare tiny files:

| File | Purpose |
| ---- | ------- |
| `valid-avatar.png` | valid image |
| `valid-thumbnail.webp` | valid image |
| `valid-video.mp4` | valid video, small fixture |
| `bad-type.txt` | wrong extension/MIME |
| `spoofed.png` | text file renamed `.png` |
| `oversized-image.png` | exceeds configured image limit if practical |

Do not commit fixture binaries unless they are tiny and intentionally placed under test fixtures.

---

## 4. REST Upload Smoke

### 4.1 Avatar Upload

1. Login learner.
2. Upload `valid-avatar.png` from `/profile`.

Expected:

- Progress appears.
- Upload succeeds.
- Profile save persists avatar.
- Refresh page shows avatar.

### 4.2 Course Thumbnail Upload

1. Login instructor.
2. Open course create/edit.
3. Upload `valid-thumbnail.webp`.
4. Save course.

Expected:

- Preview appears.
- Course detail/card uses thumbnail URL.
- Backend links asset to course.

### 4.3 Lesson Video Upload

1. Login instructor.
2. Open video lesson create/edit.
3. Upload `valid-video.mp4`.
4. Save lesson.

Expected:

- Progress appears.
- Video URL field/state is populated.
- Learner lesson player can load the lesson after publish/enroll flow.

---

## 5. Upload Negative Smoke

| Case | Steps | Expected |
| ---- | ----- | -------- |
| Wrong extension | Upload `bad-type.txt` to avatar | client or server rejects |
| MIME spoof | Upload `spoofed.png` | server rejects magic bytes |
| Oversized | Upload oversized image/video | server returns 413 or safe validation error |
| Anonymous | Logout and call upload endpoint | 401 |
| Wrong role | Learner uploads course thumbnail endpoint | 403 |
| Multiple files | Try multipart with 2 files | 400 |

Record requestId for any server rejection.

---

## 6. Cloudinary Storage Smoke

After a successful avatar/course/lesson upload, verify:

- Response `provider` is `cloudinary`.
- Response `public_url` starts with `https://res.cloudinary.com/`.
- Response does not include `CLOUDINARY_API_SECRET`, raw API key or upload signature.
- `upload_assets.storage_key` stores Cloudinary `public_id`, not the original filename.
- File appears in the expected Cloudinary folder.
- Deleting/replacing an asset uses backend authorization; frontend never calls Cloudinary directly.

Record one successful asset id and one Cloudinary public id in `Sprint Report.md`.

---

## 7. CSRF Smoke

Run only after CSRF implementation is enabled in env.

1. Login with cookie auth.
2. Remove/omit `X-CSRF-Token`.
3. Call a protected mutation or upload route.

Expected:

- Request is rejected with CSRF domain code.

Then:

1. Send matching `X-CSRF-Token`.
2. Repeat mutation/upload.

Expected:

- Request succeeds.

Bearer token Apollo Sandbox flow should still work without CSRF header.

---

## 8. GraphQL Abuse Smoke

### 8.1 Depth

Run intentionally deep query.

Expected:

- Rejected with `QUERY_TOO_COMPLEX` or configured stable code.

### 8.2 Complexity

Run a broad query with large nested selections/list limits.

Expected:

- Rejected before expensive DB execution.

### 8.3 Pagination

Call list query with:

```json
{
  "pagination": {
    "page": 1,
    "limit": 9999
  }
}
```

Expected:

- Rejected or capped according Sprint 7 contract.

---

## 9. Rate Limit Smoke

1. Repeatedly call login or upload endpoint over the configured threshold.

Expected:

- Response 429.
- `Retry-After` header exists.
- Error body has stable code.

Use low test env limits for manual smoke if needed.

---

## 10. Observability Smoke

### 10.1 Health/Ready

Open:

```text
http://localhost:4000/health
http://localhost:4000/ready
```

Expected:

- health returns `ok`.
- ready returns DB status.
- no secret is exposed.

### 10.2 Metrics

Open:

```text
http://localhost:4000/metrics
```

Expected:

- safe counters exist.
- no token/cookie/email/password/connection string appears.

### 10.3 Logs

Perform upload and GraphQL query.

Expected log fields:

- requestId
- method/route or operationName
- statusCode
- durationMs
- safe user id if available

Confirm logs do not include:

- raw cookie
- access token
- refresh token
- password
- raw file bytes

---

## 11. Cleanup Job Smoke

Dry run:

```powershell
cd Backend
npm run job:cleanup:uploads -- --mode=dry-run
```

Expected:

- reports matched/deleted/failed.
- deleted is 0 in dry-run.

Apply mode should only be run if test data is safe:

```powershell
npm run job:cleanup:uploads -- --mode=apply
```

Expected:

- only eligible orphan assets are deleted/marked deleted.

---

## 12. Regression Smoke

Run quick check:

1. Login/register still works.
2. Catalog still loads.
3. Instructor course edit still saves.
4. Lesson editor still saves non-upload fields.
5. Learner enroll/payment/progress still works.
6. Messaging/tickets/notifications still work.
7. Admin dashboard/audit still works.

---

## 13. Evidence To Record

Update `Sprint Report.md` with:

- Backend lint/test/build.
- Frontend lint/test/build.
- Upload positive/negative smoke.
- Cloudinary provider smoke.
- CSRF/rate/depth smoke.
- Cleanup dry-run output.
- Observability check result.
- Deferred Cloudinary hardening/security items.
