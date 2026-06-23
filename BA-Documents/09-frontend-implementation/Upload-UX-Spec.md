# Upload UX Spec

> **Mục đích:** Chuẩn hóa UX upload avatar, thumbnail và video trên frontend.  
> **Nguồn:** `../08-backend-implementation/Upload-Implementation-Spec.md`.

---

## 1. Upload Flow

```text
User selects file
  -> client validates type/size
  -> preview if applicable
  -> REST upload with progress
  -> receive asset_id/url/public_id
  -> attach URL through GraphQL mutation
  -> show success
```

Important:
- Upload success alone does not mean entity saved.
- A course/lesson/profile mutation must attach the uploaded URL; frontend keeps `asset_id` for retry/debug support.

---

## 2. Upload Use Cases

| Use case | Screen | Endpoint | Attach mutation |
|---|---|---|---|
| Avatar | Profile | `/api/upload/avatar` | `updateMyProfile` |
| Course thumbnail | Create/Edit Course | `/api/upload/thumbnail` | `createCourse` or `updateCourse` |
| Lesson video | Video Lesson Editor | `/api/upload/video` | `createLesson` or `updateLesson` |

---

## 3. Client Validation

| File | Type | Max size | Preview |
|---|---|---:|---|
| Avatar | jpg/png/webp | 2MB | Image preview |
| Thumbnail | jpg/png/webp | 5MB | Image preview |
| Video | mp4/webm | 500MB | File info/video preview optional |

Client messages:

| Error | Message |
|---|---|
| Invalid type | File không đúng định dạng được hỗ trợ |
| Too large | File vượt quá dung lượng cho phép |
| Network fail | Upload thất bại. Vui lòng thử lại |
| Server reject | Show server safe message + requestId if available |

---

## 4. Upload Component States

| State | UI |
|---|---|
| Empty | Dropzone + file requirements |
| Selected | File name/size + preview |
| Uploading | Progress bar, percent, disable submit if URL required |
| Uploaded | Success state, URL stored in form state |
| Failed | Error message + Retry + Remove |
| Cancelled | Return to selected/empty |

Video upload:
- Long uploads need visible progress.
- Allow cancel if transport supports it.
- Keep page from accidental navigation while uploading.

---

## 5. Attach Behavior

| Scenario | Behavior |
|---|---|
| Upload avatar success | Immediately call `updateMyProfile` or wait for Save depending profile form design |
| Thumbnail in create course | Store `thumbnail_url` in form state; attach when create/update course |
| Video lesson | Store `video_url` in lesson content; submit lesson mutation after upload |
| Upload succeeds but mutation fails | Show form error; keep uploaded URL for retry |
| User removes uploaded file before save | Clear local URL; backend cleanup job handles orphan |

---

## 6. Accessibility

| Requirement | Rule |
|---|---|
| Dropzone | Also has normal file input button |
| Progress | Expose progress text, not only visual bar |
| Error | Announce error via accessible alert region |
| Keyboard | Upload/remove/retry accessible by keyboard |
| File requirement | Visible text near control |

---

## 7. Upload Test Cases

| Test | Expected |
|---|---|
| Upload valid avatar | Preview then saved avatar |
| Upload avatar over 2MB | Client blocks before request |
| Upload wrong thumbnail type | Client blocks |
| Upload video valid | Progress shown and URL attached to lesson |
| Upload network fail | Retry available |
| Attach mutation forbidden | Show forbidden/error state, do not claim saved |
| Navigate while uploading | Warn user |

---

## 8. Upload UX Checklist

- [ ] Type/size text visible.
- [ ] Client validates before request.
- [ ] Progress state implemented.
- [ ] Retry/remove actions implemented.
- [ ] Upload URL attach mutation defined.
- [ ] Error message includes requestId if available.
- [ ] Keyboard and screen reader usable.
