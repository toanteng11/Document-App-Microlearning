# Form Validation Spec - Frontend

> **Mục đích:** Chuẩn hóa validation frontend và mapping server field errors.  
> **Nguồn:** `../08-backend-implementation/Validation-Spec.md`.

---

## 1. Validation Principles

| Rule | Specification |
|---|---|
| Client validates early | Required fields, length, format, size |
| Server remains final | Display server field errors if returned |
| Same message style | Vietnamese, specific and friendly |
| Field-level first | Prefer inline field error over generic toast |
| Prevent layout shift | Reserve error space or stable field layout |

---

## 2. Auth Forms

| Form | Field | Rule | Message |
|---|---|---|---|
| Register | full_name | 2-100 chars | Họ tên cần từ 2 đến 100 ký tự |
| Register/Login/Forgot | email | valid email | Email không hợp lệ |
| Register | password | min 8, has letter + number | Mật khẩu cần tối thiểu 8 ký tự và gồm chữ, số |
| Login | password | required | Vui lòng nhập mật khẩu |
| Reset | newPassword | same password policy | Mật khẩu mới chưa đạt yêu cầu |

Server errors:
- `CONFLICT` field `email`: Email đã được sử dụng.
- `FORBIDDEN` locked account: Tài khoản đã bị khóa.

---

## 3. Course Forms

| Field | Rule | Message |
|---|---|---|
| title | 10-200 chars | Tiêu đề khóa học cần từ 10 đến 200 ký tự |
| description | min 20 chars | Mô tả cần tối thiểu 20 ký tự |
| category | required enum | Vui lòng chọn danh mục |
| level | required enum | Vui lòng chọn trình độ |
| price | number >= 0 | Giá khóa học không được âm |
| tags | max 10 tags, each 1-30 chars | Tối đa 10 thẻ, mỗi thẻ tối đa 30 ký tự |
| thumbnail | jpg/png/webp <= 5MB | Ảnh bìa phải là JPG, PNG hoặc WebP và không vượt quá 5MB |

Publish checklist:
- Has at least 1 section.
- Every section has at least 1 lesson.

---

## 4. Section & Lesson Forms

| Form | Field | Rule | Message |
|---|---|---|---|
| Section | title | 2-150 chars | Tên chương cần từ 2 đến 150 ký tự |
| Section | description | max 500 chars | Mô tả chương không vượt quá 500 ký tự |
| Lesson | title | 2-150 chars | Tên bài học cần từ 2 đến 150 ký tự |
| Video | video file | mp4/webm <= 500MB | Video phải là MP4 hoặc WebM và không vượt quá 500MB |
| Video | duration_seconds | > 0 | Thời lượng video không hợp lệ |
| Flashcard | cards | at least 2 cards | Bài flashcard cần ít nhất 2 thẻ |
| Flashcard | front/back | 1-500 chars | Nội dung thẻ không được để trống |
| Article | body | min 100 chars | Bài viết cần tối thiểu 100 ký tự |

---

## 5. Profile & Upload Forms

| Field | Rule | Message |
|---|---|---|
| full_name | 2-100 chars | Họ tên cần từ 2 đến 100 ký tự |
| bio | max 500 chars | Bio không vượt quá 500 ký tự |
| avatar | jpg/png/webp <= 2MB | Ảnh đại diện phải là JPG, PNG hoặc WebP và không vượt quá 2MB |

Rules:
- Email is read-only.
- Upload preview shown before save if possible.

---

## 6. Messaging & Ticket Forms

| Form | Field | Rule | Message |
|---|---|---|---|
| Message | content | 1-2000 chars | Tin nhắn không được để trống |
| Ticket | subject | 10-200 chars | Tiêu đề ticket cần từ 10 đến 200 ký tự |
| Ticket | description | min 20 chars | Mô tả cần tối thiểu 20 ký tự |
| Ticket | category | required enum | Vui lòng chọn phân loại |

Ticket admin:
- `assignTicket`: assignee required.
- `resolveTicket`: disabled until ticket is assigned/in_progress.
- `closeTicket`: only enabled from resolved.

---

## 7. Error Mapping

GraphQL error mapping:

```text
if extensions.field exists:
  set field error
else if code is UNAUTHENTICATED:
  redirect login
else if code is FORBIDDEN:
  show forbidden state
else:
  show inline form alert or toast
```

Rules:
- Do not show raw server stack.
- Include `requestId` in support-friendly error detail if available.

---

## 8. Form UX Checklist

- [ ] Submit disabled while loading.
- [ ] Enter key submits simple forms.
- [ ] Escape closes modal forms if safe.
- [ ] Dirty form warns before navigation on long editors.
- [ ] Server field errors appear under correct fields.
- [ ] First invalid field receives focus after submit fail.
