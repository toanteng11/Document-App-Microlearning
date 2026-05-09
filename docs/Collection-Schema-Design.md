# 🗄️ Collection Schema Design — Microlearning App

> **Mục đích:** Mô tả toàn bộ thiết kế cơ sở dữ liệu MongoDB cho hệ thống Microlearning App.  
> **Cơ sở dữ liệu:** MongoDB (NoSQL)  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026  
> **Tác giả:** Business Analyst

---

## 📌 Tổng Quan Kiến Trúc Dữ Liệu

Hệ thống gồm **10 Collection chính**, phản ánh đầy đủ 3 module cốt lõi:
- **M1 – Quản lý Nội dung:** `users`, `courses`, `sections`, `lessons`
- **M2 – Quản lý Người dùng:** `users`, `roles`
- **M3 – Học tập & Tiến độ:** `enrollments`, `lesson_progress`
- **M6 – Tương tác:** `messages`
- **M8 – Hỗ trợ:** `support_tickets`, `notifications`

```
users
 ├── courses (instructor_id → users._id)
 │    └── sections (course_id → courses._id)
 │         └── lessons (section_id → sections._id)
 ├── enrollments (learner_id → users._id, course_id → courses._id)
 │    └── lesson_progress (enrollment_id → enrollments._id)
 ├── messages (sender_id / receiver_id → users._id)
 └── support_tickets (created_by → users._id)
```

---

## 1. Collection: `users`

> **Mô tả:** Lưu trữ thông tin tất cả người dùng trong hệ thống — Admin, Instructor và Learner. Đây là collection trung tâm, được tham chiếu bởi hầu hết các collection khác.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|------------|-------------|----------|-------|
| `_id` | ObjectId | ✅ | Khóa chính, MongoDB tự sinh |
| `full_name` | String | ✅ | Họ và tên đầy đủ của người dùng |
| `email` | String | ✅ | Email đăng nhập, duy nhất trong hệ thống |
| `password_hash` | String | ✅ | Mật khẩu đã được mã hóa bcrypt |
| `avatar_url` | String | ❌ | URL ảnh đại diện (lưu trên Cloud Storage) |
| `roles` | [String] | ✅ | Danh sách vai trò: `["admin"]`, `["instructor"]`, `["learner"]` |
| `bio` | String | ❌ | Giới thiệu ngắn (dành cho Instructor) |
| `is_active` | Boolean | ✅ | Trạng thái tài khoản: `true` = đang hoạt động |
| `created_at` | Date | ✅ | Thời điểm tạo tài khoản |
| `updated_at` | Date | ✅ | Thời điểm cập nhật gần nhất |

**Business Rules:**
- Email phải là duy nhất (`unique index`)
- `roles` hỗ trợ đa vai trò (một người có thể vừa là Instructor vừa là Learner)
- Chỉ Admin mới có thể thay đổi `is_active`

---

## 2. Collection: `courses`

> **Mô tả:** Lưu thông tin khóa học do Instructor tạo. Mỗi khóa học có thể gồm nhiều Section (chương), hỗ trợ cả khóa học miễn phí và trả phí.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|------------|-------------|----------|-------|
| `_id` | ObjectId | ✅ | Khóa chính |
| `title` | String | ✅ | Tên khóa học |
| `description` | String | ✅ | Mô tả nội dung và mục tiêu khóa học |
| `thumbnail_url` | String | ❌ | URL ảnh bìa khóa học |
| `instructor_id` | ObjectId | ✅ | Tham chiếu đến `users._id` (Instructor sở hữu) |
| `price` | Number | ✅ | Giá khóa học (0 = miễn phí) |
| `level` | String | ✅ | Trình độ: `beginner` / `intermediate` / `advanced` |
| `category` | String | ✅ | Danh mục: `technology`, `business`, `design`, ... |
| `tags` | [String] | ❌ | Từ khóa để tìm kiếm: `["react", "nodejs"]` |
| `status` | String | ✅ | Trạng thái: `draft` / `published` / `archived` |
| `is_free_preview` | Boolean | ✅ | Cho phép xem Lesson đầu tiên miễn phí |
| `total_lessons` | Number | ✅ | Tổng số bài học (denormalized để query nhanh) |
| `total_duration_min` | Number | ✅ | Tổng thời lượng ước tính (phút) |
| `created_at` | Date | ✅ | Thời điểm tạo khóa học |
| `updated_at` | Date | ✅ | Thời điểm cập nhật gần nhất |

**Business Rules:**
- Chỉ Instructor mới có thể tạo và chỉnh sửa khóa học của mình
- Khóa học phải ở trạng thái `published` thì Learner mới có thể đăng ký
- Admin có thể thay đổi `status` của bất kỳ khóa học nào

---

## 3. Collection: `sections`

> **Mô tả:** Đại diện cho các chương (chapter) bên trong một khóa học. Mỗi Section chứa nhiều Lesson, giúp tổ chức nội dung có cấu trúc rõ ràng.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|------------|-------------|----------|-------|
| `_id` | ObjectId | ✅ | Khóa chính |
| `course_id` | ObjectId | ✅ | Tham chiếu đến `courses._id` |
| `title` | String | ✅ | Tên chương (VD: "Chương 1: Giới thiệu React") |
| `description` | String | ❌ | Mô tả ngắn về nội dung chương |
| `order` | Number | ✅ | Số thứ tự hiển thị (1, 2, 3,...) |
| `created_at` | Date | ✅ | Thời điểm tạo |
| `updated_at` | Date | ✅ | Thời điểm cập nhật |

**Business Rules:**
- Một khóa học phải có ít nhất 1 Section
- `order` không được trùng nhau trong cùng một khóa học
- Xóa Course thì cascade xóa toàn bộ Section liên quan

---

## 4. Collection: `lessons`

> **Mô tả:** Đơn vị học tập cơ bản (bài học). Mỗi Lesson thuộc một Section, hỗ trợ 3 loại nội dung: **Video**, **Flashcard**, **Article**. Đây là nơi chứa nội dung microlearning thực sự.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|------------|-------------|----------|-------|
| `_id` | ObjectId | ✅ | Khóa chính |
| `section_id` | ObjectId | ✅ | Tham chiếu đến `sections._id` |
| `course_id` | ObjectId | ✅ | Tham chiếu đến `courses._id` (denormalized) |
| `title` | String | ✅ | Tên bài học |
| `type` | String | ✅ | Loại nội dung: `video` / `flashcard` / `article` |
| `order` | Number | ✅ | Số thứ tự trong Section |
| `is_free_preview` | Boolean | ✅ | Bài học này có thể xem miễn phí không |
| `duration_min` | Number | ❌ | Thời lượng ước tính (phút), áp dụng cho video |
| `content` | Object | ✅ | Nội dung chi tiết, cấu trúc thay đổi theo `type` |
| `created_at` | Date | ✅ | Thời điểm tạo |
| `updated_at` | Date | ✅ | Thời điểm cập nhật |

### Chi Tiết Trường `content` theo từng loại:

#### 📹 Khi `type = "video"`:
```json
"content": {
  "video_url": "https://cloudinary.com/...",
  "thumbnail_url": "https://...",
  "duration_seconds": 480,
  "transcript": "Nội dung phụ đề/script..."
}
```

#### 🃏 Khi `type = "flashcard"`:
```json
"content": {
  "cards": [
    { "front": "React là gì?", "back": "Thư viện UI của Facebook" },
    { "front": "JSX là gì?", "back": "Cú pháp mở rộng của JavaScript" }
  ]
}
```

#### 📝 Khi `type = "article"`:
```json
"content": {
  "body": "<p>Nội dung bài viết HTML...</p>",
  "reading_time_min": 5
}
```

**Business Rules:**
- Bài học đầu tiên của khóa học (order = 1 trong Section 1) mặc định `is_free_preview = true`
- Learner chưa enrolled chỉ truy cập được bài học có `is_free_preview = true`

---

## 5. Collection: `enrollments`

> **Mô tả:** Ghi nhận việc Learner đăng ký vào một khóa học. Mỗi enrollment là mối quan hệ N-N giữa User (Learner) và Course, đồng thời theo dõi tiến độ tổng thể.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|------------|-------------|----------|-------|
| `_id` | ObjectId | ✅ | Khóa chính |
| `learner_id` | ObjectId | ✅ | Tham chiếu đến `users._id` (Learner) |
| `course_id` | ObjectId | ✅ | Tham chiếu đến `courses._id` |
| `status` | String | ✅ | Trạng thái: `active` / `completed` / `cancelled` |
| `progress_percent` | Number | ✅ | Phần trăm hoàn thành (0–100) |
| `completed_at` | Date | ❌ | Thời điểm hoàn thành khóa học (nếu có) |
| `enrolled_at` | Date | ✅ | Thời điểm đăng ký |
| `last_accessed_at` | Date | ❌ | Lần truy cập học gần nhất |

**Business Rules:**
- Mỗi Learner chỉ được đăng ký một khóa học **một lần** (`unique index: learner_id + course_id`)
- `progress_percent` được tự động tính lại mỗi khi `lesson_progress` cập nhật
- Khi `progress_percent = 100`, hệ thống tự cập nhật `status = completed`

---

## 6. Collection: `lesson_progress`

> **Mô tả:** Theo dõi chi tiết tiến độ học của Learner cho từng bài học riêng lẻ. Là dữ liệu nền để tính `progress_percent` trong `enrollments`.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|------------|-------------|----------|-------|
| `_id` | ObjectId | ✅ | Khóa chính |
| `enrollment_id` | ObjectId | ✅ | Tham chiếu đến `enrollments._id` |
| `learner_id` | ObjectId | ✅ | Tham chiếu đến `users._id` (denormalized) |
| `lesson_id` | ObjectId | ✅ | Tham chiếu đến `lessons._id` |
| `is_completed` | Boolean | ✅ | Bài học đã hoàn thành chưa |
| `last_position_sec` | Number | ❌ | Vị trí video dừng lại (giây), chỉ áp dụng cho video |
| `completed_at` | Date | ❌ | Thời điểm đánh dấu hoàn thành |
| `updated_at` | Date | ✅ | Thời điểm cập nhật gần nhất |

**Business Rules:**
- Mỗi Learner chỉ có **một bản ghi** per lesson per enrollment
- `last_position_sec` cho phép tính năng "tiếp tục xem từ chỗ dừng"

---

## 7. Collection: `messages`

> **Mô tả:** Lưu trữ tin nhắn trực tiếp giữa Learner và Instructor trong phạm vi một khóa học. Phục vụ tính năng tương tác và hỗ trợ học tập (Module M6).

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|------------|-------------|----------|-------|
| `_id` | ObjectId | ✅ | Khóa chính |
| `sender_id` | ObjectId | ✅ | Tham chiếu đến `users._id` (người gửi) |
| `receiver_id` | ObjectId | ✅ | Tham chiếu đến `users._id` (người nhận) |
| `course_id` | ObjectId | ✅ | Tin nhắn thuộc khóa học nào |
| `content` | String | ✅ | Nội dung tin nhắn |
| `is_read` | Boolean | ✅ | Đã đọc chưa: `true` / `false` |
| `sent_at` | Date | ✅ | Thời điểm gửi tin nhắn |

**Business Rules:**
- Learner chỉ được nhắn tin với Instructor của khóa học họ đã đăng ký
- Instructor có thể nhắn tin với bất kỳ Learner nào trong khóa học của mình

---

## 8. Collection: `support_tickets`

> **Mô tả:** Quản lý yêu cầu hỗ trợ từ người dùng (Learner hoặc Instructor) gửi đến Admin. Phục vụ Module M8 — Hỗ trợ & Vận hành.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|------------|-------------|----------|-------|
| `_id` | ObjectId | ✅ | Khóa chính |
| `created_by` | ObjectId | ✅ | Tham chiếu đến `users._id` (người tạo ticket) |
| `subject` | String | ✅ | Tiêu đề/chủ đề yêu cầu hỗ trợ |
| `description` | String | ✅ | Mô tả chi tiết vấn đề |
| `category` | String | ✅ | Loại: `technical` / `billing` / `content` / `other` |
| `status` | String | ✅ | Trạng thái: `open` / `in_progress` / `resolved` / `closed` |
| `priority` | String | ✅ | Mức ưu tiên: `low` / `medium` / `high` |
| `assigned_to` | ObjectId | ❌ | Admin/Staff phụ trách xử lý |
| `resolved_at` | Date | ❌ | Thời điểm giải quyết xong |
| `created_at` | Date | ✅ | Thời điểm tạo ticket |
| `updated_at` | Date | ✅ | Thời điểm cập nhật |

**Business Rules:**
- Chỉ Admin mới có thể thay đổi `status` và `assigned_to`
- Ticket mới tạo mặc định `status = open` và `priority = medium`

---

## 9. Collection: `notifications`

> **Mô tả:** Lưu trữ thông báo gửi đến từng người dùng. Hỗ trợ các sự kiện hệ thống như: đăng ký thành công, có tin nhắn mới, ticket được giải quyết.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|------------|-------------|----------|-------|
| `_id` | ObjectId | ✅ | Khóa chính |
| `user_id` | ObjectId | ✅ | Tham chiếu đến `users._id` (người nhận thông báo) |
| `type` | String | ✅ | Loại: `enrollment` / `message` / `ticket_update` / `system` |
| `title` | String | ✅ | Tiêu đề thông báo ngắn gọn |
| `body` | String | ✅ | Nội dung đầy đủ của thông báo |
| `ref_id` | ObjectId | ❌ | Tham chiếu đến document liên quan (enrollment, message,...) |
| `ref_type` | String | ❌ | Loại document tham chiếu: `enrollment` / `message` / ... |
| `is_read` | Boolean | ✅ | Người dùng đã đọc thông báo chưa |
| `created_at` | Date | ✅ | Thời điểm tạo thông báo |

---

## 10. Collection: `audit_logs`

> **Mô tả:** Ghi lại toàn bộ các hành động quan trọng trong hệ thống phục vụ mục đích kiểm tra, bảo mật và debug. Admin có thể tra cứu lịch sử thao tác.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|------------|-------------|----------|-------|
| `_id` | ObjectId | ✅ | Khóa chính |
| `actor_id` | ObjectId | ✅ | Tham chiếu đến `users._id` (người thực hiện) |
| `action` | String | ✅ | Hành động: `create_course` / `delete_user` / `publish_course` / ... |
| `target_type` | String | ✅ | Loại đối tượng bị tác động: `course` / `user` / `lesson` / ... |
| `target_id` | ObjectId | ✅ | ID của đối tượng bị tác động |
| `metadata` | Object | ❌ | Dữ liệu bổ sung (giá trị trước/sau khi thay đổi) |
| `ip_address` | String | ❌ | Địa chỉ IP của người thực hiện |
| `created_at` | Date | ✅ | Thời điểm hành động xảy ra |

---

## 📊 Sơ Đồ Quan Hệ Tổng Thể

```
users (1) ──────────────────── (N) courses
                                      │
                               (1)    │
                                └──── (N) sections
                                            │
                                     (1)   │
                                      └─── (N) lessons

users (1) ──── (N) enrollments (N) ──── (1) courses
                      │
               (1)    │
                └───── (N) lesson_progress (N) ──── (1) lessons

users (1) ──── (N) messages (sender / receiver)
users (1) ──── (N) support_tickets
users (1) ──── (N) notifications
users (1) ──── (N) audit_logs (actor)
```

---

## 🔑 Indexes Quan Trọng

| Collection | Index | Lý Do |
|------------|-------|-------|
| `users` | `email` (unique) | Đảm bảo email không trùng lặp |
| `courses` | `instructor_id`, `status`, `category` | Lọc khóa học theo giảng viên, trạng thái |
| `sections` | `course_id` | Lấy tất cả chương theo khóa học |
| `lessons` | `section_id`, `course_id` | Lấy bài học theo chương/khóa học |
| `enrollments` | `(learner_id + course_id)` (unique) | Ngăn đăng ký trùng |
| `lesson_progress` | `(enrollment_id + lesson_id)` (unique) | Ngăn tiến độ trùng |
| `messages` | `sender_id`, `receiver_id`, `course_id` | Query tin nhắn nhanh |
| `notifications` | `user_id`, `is_read` | Lấy thông báo chưa đọc |

---

## 📋 Bảng Tổng Hợp Các Collection

| # | Collection | Số Thuộc Tính | Chức Năng Chính | Module |
|---|------------|--------------|----------------|--------|
| 1 | `users` | 10 | Quản lý người dùng, xác thực, phân quyền | M2 |
| 2 | `courses` | 15 | Thông tin khóa học | M1 |
| 3 | `sections` | 7 | Chương/chủ đề trong khóa học | M1 |
| 4 | `lessons` | 10 | Bài học (Video/Flashcard/Article) | M1 |
| 5 | `enrollments` | 8 | Đăng ký khóa học, tiến độ tổng thể | M3 |
| 6 | `lesson_progress` | 8 | Tiến độ từng bài học | M3 |
| 7 | `messages` | 7 | Tin nhắn Learner ↔ Instructor | M6 |
| 8 | `support_tickets` | 11 | Yêu cầu hỗ trợ | M8 |
| 9 | `notifications` | 9 | Thông báo hệ thống | M8 |
| 10 | `audit_logs` | 8 | Lịch sử hành động hệ thống | M8 |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
