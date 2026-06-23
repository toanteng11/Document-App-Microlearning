# Upload Implementation Spec

> **Mục đích:** Làm rõ cách triển khai REST upload cho avatar, thumbnail và video.  
> **Nguồn:** `../04-api-system/API-Contract-GraphQL.md`, `../07-production-readiness/Security-Requirements.md`, `../02-data-model/Collection-Schema-Design.md`.

---

## 1. Upload Architecture

```text
Client
  -> REST upload endpoint
  -> upload middleware validates auth/type/size
  -> storage service saves file
  -> endpoint creates upload_assets metadata
  -> endpoint returns url/public_id/asset_id
  -> client calls GraphQL mutation to attach URL
```

Important:
- Upload endpoint stores file, creates `upload_assets` metadata and returns metadata.
- Entity ownership/business rules are applied when attaching URL through GraphQL mutation.

---

## 2. Endpoints

| Endpoint | Access | Purpose |
|---|---|---|
| `POST /api/upload/avatar` | Auth | Upload current user's avatar |
| `POST /api/upload/thumbnail` | Instructor | Upload course thumbnail |
| `POST /api/upload/video` | Instructor | Upload lesson video |

Request:

```http
POST /api/upload/avatar
Content-Type: multipart/form-data
Cookie: accessToken=<jwt>

file=<binary>
```

Success:

```json
{
  "success": true,
  "data": {
    "asset_id": "665a00000000000000000901",
    "url": "https://storage.example.com/microlearning/avatars/user-id/file.webp",
    "public_id": "microlearning/avatars/user-id/file"
  },
  "requestId": "req_01J..."
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "BAD_USER_INPUT",
    "message": "File không đúng định dạng hoặc vượt quá dung lượng cho phép",
    "field": "file"
  },
  "requestId": "req_01J..."
}
```

---

## 3. File Rules

| Endpoint | MIME | Max size | Folder |
|---|---|---:|---|
| Avatar | `image/jpeg`, `image/png`, `image/webp` | 2MB | `microlearning/avatars/{userId}` |
| Thumbnail | `image/jpeg`, `image/png`, `image/webp` | 5MB | `microlearning/thumbnails/{instructorId}` |
| Video | `video/mp4`, `video/webm` | 500MB | `microlearning/videos/{instructorId}` |

Validation:

- MIME type allowlist.
- File extension allowlist.
- Magic bytes check when possible.
- File size limit before storage upload.
- Server-generated filename.
- No direct use of original filename as path.

---

## 4. StorageService Interface

```text
uploadFile({ bufferOrStream, folder, contentType, size, ownerId })
deleteFile(publicId)
getSignedUrl(publicId) optional
```

Return:

```json
{
  "url": "https://...",
  "public_id": "microlearning/videos/...",
  "bytes": 123456,
  "content_type": "video/mp4"
}
```

Provider:
- Dev: local/mock storage is acceptable.
- Production: Cloudinary/S3-compatible storage through `storage.service`.

---

## 5. Attach Flow

| Upload | Attach mutation | `upload_assets` update |
|---|---|---|
| Avatar URL | `updateMyProfile(input: { avatar_url })` | `status=attached`, `attached_to=user.avatar_url` |
| Thumbnail URL | `updateCourse(id, input: { thumbnail_url })` | `status=attached`, `attached_to=course.thumbnail_url` |
| Video URL | `createLesson` or `updateLesson` with `content.video_url` | `status=attached`, `attached_to=lesson.content.video_url` |

Attach rules:
- Only owner/admin can attach URL to protected entity.
- URL should be from trusted storage domain or signed metadata.
- Orphan uploaded files are cleaned if not attached after grace period.

---

## 6. Orphan Cleanup

| Case | Cleanup behavior |
|---|---|
| Upload succeeds but mutation not called | Delete after 24 hours if no reference |
| Upload succeeds but mutation fails | Client can retry attach; job cleans later |
| User replaces avatar | Delete old avatar after grace period |
| Draft course deleted | Delete draft-only thumbnail/videos if no reference |

Implementation:
- Store upload metadata in `upload_assets`.
- Track `owner_id`, `purpose`, `public_id`, `url`, `mime_type`, `size_bytes`, `status`, `attached_to`, `expires_at`, `created_at`.

---

## 7. Security Requirements

| Requirement | Rule |
|---|---|
| Auth | All upload endpoints require auth |
| Authorization | Thumbnail/video require instructor |
| Rate limit | Lower limit than GraphQL normal request |
| Malware scan | Production recommended; quarantine if available |
| Logging | Log metadata only, not raw file |
| Error | Do not expose provider secret/error details |
| Timeout | Video upload has explicit timeout and user-friendly error |

---

## 8. Upload Acceptance Tests

| Test | Expected |
|---|---|
| Upload valid avatar | Returns `asset_id`, URL and `public_id` |
| Upload avatar > 2MB | `BAD_USER_INPUT` |
| Upload `.exe` renamed as `.jpg` | Rejected by magic bytes/type check |
| Learner upload thumbnail | `FORBIDDEN` |
| Instructor upload video > 500MB | Rejected |
| Attach video URL to another instructor's lesson | `FORBIDDEN` |
| Orphan file cleanup job | Deletes unattached file after grace period |
