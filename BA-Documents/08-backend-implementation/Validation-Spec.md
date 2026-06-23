# Validation Spec

> **Mục đích:** Chuẩn hóa validation đầu vào cho GraphQL và REST upload.  
> **Nguyên tắc:** Validate ở boundary trước service, nhưng service vẫn phải bảo vệ business rule quan trọng.

---

## 1. Common Validation Rules

| Field type | Rule |
|---|---|
| `ID` | Valid MongoDB ObjectId |
| `String` | Trim trước khi validate |
| `Email` | Lowercase + valid email format |
| `URL` | Valid URL, allow only trusted storage URL if attaching uploaded file |
| `PaginationInput.page` | integer >= 1 |
| `PaginationInput.limit` | integer 1-100, default 20 |
| Enum | Must be one of GraphQL enum values |
| Date range | `from <= to` |

Error:
- Use `BAD_USER_INPUT`.
- Include `extensions.field` when possible.

---

## 2. Auth Validation

| Input | Field | Rule |
|---|---|---|
| `RegisterInput` | `full_name` | required, 2-100 chars |
| `RegisterInput` | `email` | required, valid email |
| `RegisterInput` | `password` | required, min 8, has letter + number |
| `login` | `email` | required, valid email |
| `login` | `password` | required |
| `forgotPassword` | `email` | required, valid email |
| `resetPassword` | `token` | required |
| `resetPassword` | `newPassword` | min 8, has letter + number |
| `changePassword` | `currentPassword` | required |
| `changePassword` | `newPassword` | min 8, has letter + number |

Security:
- Do not reveal if email exists in `forgotPassword`.

---

## 3. User Validation

| Input | Field | Rule |
|---|---|---|
| `UpdateMyProfileInput` | `full_name` | optional, 2-100 chars |
| `UpdateMyProfileInput` | `bio` | optional, max 500 chars |
| `UpdateMyProfileInput` | `avatar_url` | optional, valid URL |
| `updateUserRole` | `roles` | non-empty array, allowed roles only, no duplicates |
| `toggleUserActive` | `isActive` | boolean |

Business validation:
- Admin cannot remove own last admin role.
- Admin cannot lock self.

---

## 4. Course Validation

| Input | Field | Rule |
|---|---|---|
| `CreateCourseInput` | `title` | required, 10-200 chars |
| `CreateCourseInput` | `description` | required, min 20 chars |
| `CreateCourseInput` | `level` | required enum |
| `CreateCourseInput` | `category` | required enum |
| `CreateCourseInput` | `price` | number >= 0 |
| `CreateCourseInput` | `tags` | optional, max 10 tags, each 1-30 chars |
| `UpdateCourseInput` | same fields | optional but same constraints |
| `CourseFilterInput` | `search` | optional, trim, max 100 chars |

Business validation:
- Publish requires at least one section and every section has at least one lesson.
- Delete requires `draft` and no enrollment.

---

## 5. Section/Lesson Validation

| Input | Field | Rule |
|---|---|---|
| `CreateSectionInput` | `course_id` | valid ObjectId |
| `CreateSectionInput` | `title` | required, 2-150 chars |
| `CreateSectionInput` | `description` | optional, max 500 chars |
| `reorderSections` | `sectionIds` | non-empty, unique IDs, full list |
| `CreateLessonInput` | `section_id` | valid ObjectId |
| `CreateLessonInput` | `title` | required, 2-150 chars |
| `CreateLessonInput` | `type` | required enum |
| `CreateLessonInput` | `duration_min` | optional number >= 0 |
| `reorderLessons` | `lessonIds` | non-empty, unique IDs, full list |

Lesson content by type:

| Type | Rule |
|---|---|
| `video` | `video_url` required, `duration_seconds > 0`, `thumbnail_url` optional URL |
| `flashcard` | `cards` required, length >= 2, front/back 1-500 chars |
| `article` | `body` required, min 100 chars, `reading_time_min >= 1` optional |

Security:
- Article body should be sanitized server-side if HTML is allowed.

---

## 6. Enrollment/Progress Validation

| Operation | Field | Rule |
|---|---|---|
| `enrollCourse` | `courseId` | valid ObjectId |
| `cancelEnrollment` | `enrollmentId` | valid ObjectId |
| `createPaymentSession` | `courseId` | valid ObjectId |
| `confirmPaymentSession` | `id` | valid ObjectId |
| `markLessonComplete` | `enrollmentId`, `lessonId` | valid ObjectId |
| `updateVideoPosition` | `positionSec` | integer >= 0 |

Business validation:
- `enrollCourse` requires course published and `price = 0`.
- Course paid requires payment session; session must be owner, pending and not expired before confirm.
- Video completion requires watched percent >= 80.
- Lesson must belong to enrollment course.

---

## 7. Message/Ticket/Notification Validation

| Operation | Field | Rule |
|---|---|---|
| `sendMessage` | `receiverId`, `courseId` | valid ObjectId |
| `sendMessage` | `content` | required, trim, 1-2000 chars |
| `createSupportTicket` | `subject` | required, 10-200 chars |
| `createSupportTicket` | `description` | required, min 20 chars |
| `createSupportTicket` | `category` | enum |
| `assignTicket` | `ticketId`, `assignedTo` | valid ObjectId |
| `markNotificationRead` | `id` | valid ObjectId |

Business validation:
- Message relationship must be validated by service.
- Ticket `closed` is final.

---

## 8. Upload Validation

| Endpoint | MIME types | Max size |
|---|---|---:|
| `/api/upload/avatar` | `image/jpeg`, `image/png`, `image/webp` | 2MB |
| `/api/upload/thumbnail` | `image/jpeg`, `image/png`, `image/webp` | 5MB |
| `/api/upload/video` | `video/mp4`, `video/webm` | 500MB |

Additional:
- Validate file extension and magic bytes.
- Generate server-side file name.
- Reject empty file.
- Return structured error with `requestId`.

---

## 9. Error Message Style

| Rule | Example |
|---|---|
| Vietnamese user-facing message | `Tiêu đề khóa học cần từ 10 đến 200 ký tự` |
| No raw DB message | Do not return duplicate key raw error |
| Field-specific | `extensions.field = "email"` |
| Consistent conflict | Duplicate enrollment returns `CONFLICT` |
