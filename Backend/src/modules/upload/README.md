# Upload Module

Owns Sprint 7 REST upload flow, storage provider integration, upload asset metadata and orphan cleanup.

## Endpoints

| Endpoint | Usage | Roles |
| -------- | ----- | ----- |
| `POST /upload/avatar` | user avatar | authenticated user |
| `POST /upload/course-thumbnail` | course thumbnail | instructor/admin |
| `POST /upload/lesson-thumbnail` | lesson thumbnail | instructor/admin |
| `POST /upload/lesson-video` | lesson video | instructor/admin |

All endpoints accept a single multipart field named `file`.

## Storage

`UPLOAD_PROVIDER=cloudinary` is the production-like path. The backend validates auth, role, CSRF, size, extension, MIME and magic bytes before calling Cloudinary with server-side credentials.

`UPLOAD_PROVIDER=local` is kept for tests/offline fallback and writes to `LOCAL_UPLOAD_DIR`.

Frontend must not receive `CLOUDINARY_API_SECRET` and must not upload directly to Cloudinary in Sprint 7.
