# Sprint 7 Frontend Plan - Upload UX & Security Client

---

## 1. Objective

Replace URL-only media entry with upload-first UX while keeping existing GraphQL URL fields stable.

Sprint 7 frontend must let users/instructors upload:

- Profile avatar.
- Course thumbnail.
- Video lesson file.
- Video lesson thumbnail.

It must also support:

- Upload progress.
- Cancel/retry.
- Client-side file type/size precheck.
- Server rejection display.
- CSRF header propagation for REST upload when cookie mode is used.

Provider decision:

- Frontend uploads only to backend REST endpoints, never directly to Cloudinary.
- Frontend does not know Cloudinary API key/secret.
- Backend returns `public_url` after Cloudinary upload succeeds.

---

## 2. Current Frontend Baseline

| Existing screen/component | Current behavior | Sprint 7 change |
| ------------------------- | ---------------- | --------------- |
| `ProfileForm` | Avatar URL text input | Add avatar file upload + preview; keep URL fallback advanced/manual |
| `CourseForm` | Thumbnail URL text input | Add thumbnail upload + preview |
| `LessonEditorForm` video | Video URL and Thumbnail URL fields | Add video/thumbnail upload controls; save returned URL |
| Apollo client | sends `X-Request-Id`, credentials include | Add CSRF support helper for mutation/upload |
| Error mapping | GraphQL errors supported | Add REST upload error mapper |

---

## 3. Frontend Files To Add Or Update

| Path | Action | Purpose |
| ---- | ------ | ------- |
| `src/features/upload/upload.types.ts` | Add | Upload response/error/types |
| `src/features/upload/upload.validation.ts` | Add | Client file size/type validation |
| `src/features/upload/upload.client.ts` | Add | `XMLHttpRequest` upload with progress/cancel |
| `src/features/upload/useFileUpload.ts` | Add | React hook for status/progress/error |
| `src/features/upload/components/FileUploadField.tsx` | Add | Reusable upload control |
| `src/features/upload/components/UploadPreview.tsx` | Add | Image/video preview state |
| `src/features/profile/ProfileForm.tsx` | Update | Avatar upload integration |
| `src/features/instructor/components/CourseForm.tsx` | Update | Thumbnail upload integration |
| `src/features/content/components/LessonEditorForm.tsx` | Update | Video/thumbnail upload integration |
| `src/graphql/client.ts` | Update | Optional CSRF header helper for GraphQL |
| `src/shared/lib/restErrors.ts` | Add | REST error normalization |
| `tests/component/Sprint7Upload.test.tsx` | Add | Upload UI behavior tests |

---

## 4. Upload Client Design

### 4.1 Why XMLHttpRequest

`fetch` does not reliably expose upload progress in browsers. Use `XMLHttpRequest` for Sprint 7 upload client.

### 4.2 Upload Client Contract

```ts
type UploadEndpoint =
  | "avatar"
  | "course-thumbnail"
  | "lesson-thumbnail"
  | "lesson-video";

type UploadResult = {
  asset: {
    _id: string;
    usage_type: string;
    mime_type: string;
    size_bytes: number;
    public_url: string;
  };
  requestId: string;
};
```

Function shape:

```ts
uploadFile({
  endpoint,
  file,
  onProgress,
  signal
}): Promise<UploadResult>
```

Rules:

- Include credentials.
- Include `X-Request-Id`.
- Include `X-CSRF-Token` if CSRF cookie exists.
- Do not include any Cloudinary secret or unsigned preset.
- Map REST error shape into `{ message, code, requestId }`.

---

## 5. Shared FileUploadField

Props:

```ts
type FileUploadFieldProps = {
  label: string;
  endpoint: UploadEndpoint;
  accept: string;
  maxSizeBytes: number;
  currentUrl?: string | null;
  onUploaded(publicUrl: string, assetId: string): void;
  helpText?: string;
};
```

States:

| State | UI |
| ----- | -- |
| idle | file picker + current preview |
| prechecking | local validation running |
| uploading | progress bar + cancel button |
| uploaded | success message + preview |
| rejected local | inline field error |
| rejected server | inline error with requestId if available |
| retry | retry button keeps selected file |

UX rules:

- Do not hide existing saved URL preview.
- Do not save GraphQL mutation automatically after upload unless screen already saves.
- Upload result should populate URL field/state.
- User still clicks Save for profile/course/lesson mutation.
- Avoid text overflow in file names.

---

## 6. Profile Avatar Flow

### 6.1 User Steps

1. User opens `/profile`.
2. User clicks avatar upload field.
3. User selects jpg/png/webp <= 2MB.
4. UI shows preview and upload progress.
5. Server returns `public_url`.
6. Form stores `avatar_url=public_url`.
7. User clicks save profile.
8. Backend links asset to user profile.

### 6.2 Error Handling

| Case | UI |
| ---- | -- |
| wrong type | "Only JPG, PNG or WebP is allowed." |
| too large | "Avatar must be 2MB or smaller." |
| server reject | show server safe message and requestId |
| upload canceled | return to idle with selected file available |

---

## 7. Course Thumbnail Flow

### 7.1 User Steps

1. Instructor opens create/edit course.
2. Uploads thumbnail jpg/png/webp <= 5MB.
3. UI previews thumbnail.
4. Form stores `thumbnail_url`.
5. User saves course.
6. Backend links asset to course.

### 7.2 Access Rules

Frontend hides upload control for non-instructor/admin routes by existing guards. Backend remains source of truth.

---

## 8. Lesson Video Upload Flow

### 8.1 User Steps

1. Instructor opens video lesson create/edit.
2. Uploads mp4/webm.
3. UI shows progress, cancel and retry.
4. Server returns video URL.
5. Form stores `video_url`.
6. Instructor may upload video thumbnail.
7. User saves lesson.
8. Backend links assets to lesson.

### 8.2 Video UX Detail

| Requirement | UI |
| ----------- | -- |
| Long upload | progress percent and bytes uploaded |
| Cancel | cancel button aborts request |
| Retry | retry same file after failure |
| Preview | show file name/size and existing video URL, do not autoplay |
| Accessibility | progress uses `role="progressbar"` with value |

---

## 9. CSRF Client Support

Add helper:

```ts
getCookieValue(name: string): string | null
```

For upload and Apollo request link:

- If `csrfToken` cookie exists, send `X-CSRF-Token`.
- Do not store access/refresh tokens in localStorage.
- Keep bearer token manual Apollo Sandbox flow backend-compatible.

---

## 10. Frontend Test Plan

| Test | Expected |
| ---- | -------- |
| Avatar rejects bad type locally | No request, field error |
| Avatar rejects oversized locally | No request, field error |
| Avatar upload progress renders | progressbar updates |
| Avatar upload success populates URL | hidden/state value updated |
| Upload server error maps message/requestId | inline error |
| Course thumbnail upload populates form | preview + URL |
| Video upload cancel aborts request | status returns canceled/idle |
| Lesson video upload success populates video_url | save sends returned URL |
| CSRF cookie exists | upload sends `X-CSRF-Token` |
| Existing URL fallback still works | manual URL remains editable or available |

Mock `XMLHttpRequest` in tests rather than calling real backend.

---

## 11. Frontend Acceptance Checklist

- [ ] Shared upload client and hook implemented.
- [ ] Profile avatar upload works.
- [ ] Course thumbnail upload works.
- [ ] Lesson video upload works.
- [ ] Lesson thumbnail upload works.
- [ ] Upload progress/cancel/retry states render.
- [ ] Client-side validation matches backend limits.
- [ ] REST error mapper shows safe message and requestId.
- [ ] CSRF header helper used for upload and GraphQL where applicable.
- [ ] Upload UI is responsive and text does not overlap.
- [ ] Frontend lint/test/build pass.
