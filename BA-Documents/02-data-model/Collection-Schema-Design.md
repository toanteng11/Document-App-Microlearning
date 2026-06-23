# 🗄️ Collection Schema Design — Microlearning App

> **Mục đích:** Mô tả thiết kế cơ sở dữ liệu MongoDB cho hệ thống Microlearning App ở mức BA/SA đủ rõ để backend triển khai.  
> **Cơ sở dữ liệu:** MongoDB (NoSQL)  
> **Phiên bản:** 1.1 | Ngày cập nhật: 22/06/2026  
> **Tác giả:** Business Analyst

---

## 📌 Tổng Quan Kiến Trúc Dữ Liệu

Hệ thống gồm **14 collection production-ready**. So với bản MVP ban đầu, tài liệu này bổ sung rõ nơi lưu refresh token, reset password token, payment session mô phỏng và metadata upload để tránh backend phải tự suy diễn.

| Nhóm | Collection | Vai trò |
|---|---|---|
| M1 - Nội dung học tập | `courses`, `sections`, `lessons`, `upload_assets` | Tạo, tổ chức, lưu tham chiếu media bài học |
| M2 - Người dùng & xác thực | `users`, `refresh_tokens`, `password_reset_tokens` | Tài khoản, phiên đăng nhập, reset mật khẩu |
| M3 - Học tập, thanh toán mô phỏng & tiến độ | `enrollments`, `payment_sessions`, `lesson_progress` | Đăng ký khóa học, checkout mô phỏng, tiến độ từng bài |
| M6 - Tương tác | `messages` | Tin nhắn Learner - Instructor |
| M8 - Vận hành | `support_tickets`, `notifications`, `audit_logs` | Ticket, thông báo, log kiểm toán |

Quyết định thiết kế:
- Không tạo collection `roles` riêng trong MVP. Vai trò được lưu bằng `users.roles` với enum `admin`, `instructor`, `learner`.
- Nếu sản phẩm cần RBAC động sau này, tạo thêm `roles` và `permissions` ở phase sau, không trộn vào MVP.
- Các field đếm/tổng hợp như `total_lessons`, `total_duration_min`, `enrollment_count`, `progress_percent` là denormalized và chỉ được cập nhật bởi service backend.

```text
users
 ├── refresh_tokens
 ├── password_reset_tokens
 ├── courses
 │    ├── sections
 │    │    └── lessons
 │    └── enrollments
 │         └── lesson_progress
 ├── payment_sessions
 ├── messages
 ├── support_tickets
 ├── notifications
 ├── upload_assets
 └── audit_logs
```

---

## 1. Collection: `users`

> **Mô tả:** Lưu thông tin người dùng: Admin, Instructor và Learner. Đây là collection trung tâm, được tham chiếu bởi hầu hết các collection khác.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính, MongoDB tự sinh |
| `full_name` | String | ✅ | Họ tên đầy đủ, 2-100 ký tự |
| `email` | String | ✅ | Email đăng nhập, lowercase, duy nhất |
| `password_hash` | String | ✅ | Mật khẩu đã hash, không trả về API |
| `avatar_url` | String | ❌ | URL avatar đã attach từ `upload_assets` hoặc storage tin cậy |
| `roles` | [String] | ✅ | Enum: `admin`, `instructor`, `learner`; mặc định `learner` |
| `bio` | String | ❌ | Giới thiệu ngắn, tối đa 500 ký tự |
| `is_active` | Boolean | ✅ | `true` nếu tài khoản được phép đăng nhập |
| `created_at` | Date | ✅ | Thời điểm tạo tài khoản |
| `updated_at` | Date | ✅ | Thời điểm cập nhật gần nhất |

**Business Rules:**
- Email phải có unique index.
- `roles` không được rỗng, không có phần tử trùng.
- Chỉ Admin được thay đổi `roles` và `is_active`.
- Không hard delete user đã có enrollment, message, ticket hoặc audit; dùng deactivate/anonymize theo policy.

---

## 2. Collection: `refresh_tokens`

> **Mô tả:** Lưu refresh token dạng hash để hỗ trợ logout, rotate token, revoke session và phát hiện reuse.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `user_id` | ObjectId | ✅ | Tham chiếu `users._id` |
| `token_hash` | String | ✅ | Hash của refresh token, unique, không lưu token raw |
| `expires_at` | Date | ✅ | Thời điểm hết hạn, dùng TTL index |
| `revoked_at` | Date | ❌ | Có giá trị khi token bị revoke/logout |
| `replaced_by` | ObjectId | ❌ | Token mới thay thế khi rotate |
| `created_by_ip` | String | ❌ | IP tạo session |
| `user_agent` | String | ❌ | User agent tạo session |
| `created_at` | Date | ✅ | Thời điểm tạo |

**Business Rules:**
- Token raw chỉ xuất hiện một lần ở response/cookie, không ghi log.
- Khi logout, đổi mật khẩu, reset mật khẩu hoặc khóa user, revoke token liên quan.
- Nếu phát hiện reuse token đã revoke, revoke toàn bộ token family nếu đã triển khai rotation.

---

## 3. Collection: `password_reset_tokens`

> **Mô tả:** Lưu reset password token dạng hash, dùng một lần và hết hạn nhanh.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `user_id` | ObjectId | ✅ | Tham chiếu `users._id` |
| `token_hash` | String | ✅ | Hash của reset token, unique |
| `expires_at` | Date | ✅ | Hết hạn sau 15 phút, dùng TTL index |
| `used_at` | Date | ❌ | Có giá trị khi token đã được dùng |
| `requested_by_ip` | String | ❌ | IP yêu cầu reset |
| `user_agent` | String | ❌ | User agent yêu cầu reset |
| `created_at` | Date | ✅ | Thời điểm tạo token |

**Business Rules:**
- `forgotPassword` luôn trả response an toàn, không tiết lộ email tồn tại hay không.
- `resetPassword` chỉ thành công nếu token hash tồn tại, chưa dùng và chưa hết hạn.
- Sau khi reset mật khẩu thành công, set `used_at` và revoke toàn bộ `refresh_tokens` của user.

---

## 4. Collection: `courses`

> **Mô tả:** Lưu thông tin khóa học do Instructor tạo. Mỗi khóa học có nhiều section và lesson, hỗ trợ course miễn phí và course trả phí qua checkout mô phỏng trong MVP.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `title` | String | ✅ | Tên khóa học, 10-200 ký tự |
| `description` | String | ✅ | Mô tả nội dung và mục tiêu khóa học |
| `thumbnail_url` | String | ❌ | URL ảnh bìa khóa học |
| `instructor_id` | ObjectId | ✅ | Tham chiếu `users._id` |
| `price` | Number | ✅ | Giá khóa học; `0` là miễn phí |
| `level` | String | ✅ | Enum: `beginner`, `intermediate`, `advanced` |
| `category` | String | ✅ | Enum danh mục tại mục Controlled Values |
| `tags` | [String] | ❌ | Từ khóa đã normalize lowercase |
| `status` | String | ✅ | Enum: `draft`, `published`, `archived` |
| `is_free_preview` | Boolean | ✅ | Khóa học có bài xem trước miễn phí |
| `total_lessons` | Number | ✅ | Tổng số bài học, service-owned |
| `total_duration_min` | Number | ✅ | Tổng thời lượng ước tính, service-owned |
| `enrollment_count` | Number | ✅ | Tổng enrollment active/completed, service-owned |
| `created_at` | Date | ✅ | Thời điểm tạo |
| `updated_at` | Date | ✅ | Thời điểm cập nhật |

**Business Rules:**
- Chỉ Instructor sở hữu hoặc Admin mới được cập nhật khóa học.
- Chỉ course `published` và `price = 0` mới enroll được trong MVP.
- Course đã published hoặc đã có enrollment không hard delete; chuyển `archived`.
- Publish yêu cầu có ít nhất 1 section và mỗi section có ít nhất 1 lesson.

---

## 5. Collection: `sections`

> **Mô tả:** Nhóm lesson theo chương/chủ đề trong một khóa học.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `course_id` | ObjectId | ✅ | Tham chiếu `courses._id` |
| `title` | String | ✅ | Tên chương, 2-150 ký tự |
| `description` | String | ❌ | Mô tả ngắn |
| `order` | Number | ✅ | Thứ tự hiển thị trong course |
| `created_at` | Date | ✅ | Thời điểm tạo |
| `updated_at` | Date | ✅ | Thời điểm cập nhật |

**Business Rules:**
- `order` là unique trong cùng `course_id`.
- Reorder phải gửi danh sách đầy đủ section của course để tránh mất thứ tự.
- Xóa section chỉ được phép khi course chưa published hoặc theo rule archive nội dung.

---

## 6. Collection: `lessons`

> **Mô tả:** Đơn vị học tập nhỏ nhất. Lesson thuộc một section và hỗ trợ `video`, `flashcard`, `article`.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `section_id` | ObjectId | ✅ | Tham chiếu `sections._id` |
| `course_id` | ObjectId | ✅ | Tham chiếu `courses._id`, denormalized |
| `title` | String | ✅ | Tên bài học, 2-150 ký tự |
| `type` | String | ✅ | Enum: `video`, `flashcard`, `article` |
| `order` | Number | ✅ | Thứ tự trong section |
| `is_free_preview` | Boolean | ✅ | Cho phép xem khi chưa enroll |
| `duration_min` | Number | ❌ | Thời lượng ước tính |
| `content` | Object | ✅ | Nội dung theo từng `type` |
| `created_at` | Date | ✅ | Thời điểm tạo |
| `updated_at` | Date | ✅ | Thời điểm cập nhật |

### Cấu trúc `content`

Video:

```json
{
  "video_url": "https://storage.example.com/microlearning/videos/...",
  "thumbnail_url": "https://storage.example.com/microlearning/thumbnails/...",
  "duration_seconds": 480,
  "transcript": "Nội dung phụ đề hoặc script"
}
```

Flashcard:

```json
{
  "cards": [
    { "front": "React là gì?", "back": "Thư viện UI để xây dựng giao diện" },
    { "front": "JSX là gì?", "back": "Cú pháp mở rộng của JavaScript" }
  ]
}
```

Article:

```json
{
  "body": "<p>Nội dung bài viết HTML đã sanitize...</p>",
  "reading_time_min": 5
}
```

**Business Rules:**
- `section_id + order` là unique.
- Learner chưa enroll chỉ xem được lesson `is_free_preview = true`.
- Lesson đã có progress không hard delete tùy tiện; ưu tiên archive/unpublish course hoặc thay nội dung có audit.

---

## 7. Collection: `enrollments`

> **Mô tả:** Ghi nhận Learner đăng ký khóa học và tiến độ tổng thể.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `learner_id` | ObjectId | ✅ | Tham chiếu `users._id` |
| `course_id` | ObjectId | ✅ | Tham chiếu `courses._id` |
| `status` | String | ✅ | Enum: `active`, `completed`, `cancelled` |
| `progress_percent` | Number | ✅ | 0-100, service-owned |
| `completed_at` | Date | ❌ | Thời điểm hoàn thành |
| `enrolled_at` | Date | ✅ | Thời điểm đăng ký |
| `last_accessed_at` | Date | ❌ | Lần truy cập học gần nhất |

**Business Rules:**
- Unique `(learner_id, course_id)`.
- Re-enroll bản ghi `cancelled` bằng cách reactivate, reset progress và xóa `lesson_progress` cũ.
- Khi `progress_percent = 100`, set `status = completed` và `completed_at`.

---

## 8. Collection: `payment_sessions`

> **Mô tả:** Lưu phiên thanh toán mô phỏng trong MVP cho khóa học trả phí. Collection này không đại diện cho giao dịch ngân hàng thật.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `learner_id` | ObjectId | ✅ | Tham chiếu `users._id` |
| `course_id` | ObjectId | ✅ | Tham chiếu `courses._id` |
| `amount` | Number | ✅ | Snapshot từ `courses.price` tại thời điểm tạo session |
| `currency` | String | ✅ | Mặc định `VND` |
| `status` | String | ✅ | Enum: `pending`, `paid`, `expired`, `cancelled` |
| `expires_at` | Date | ✅ | Thời điểm countdown kết thúc |
| `paid_at` | Date | ❌ | Thời điểm Learner xác nhận thanh toán mô phỏng |
| `enrollment_id` | ObjectId | ❌ | Enrollment được tạo sau khi paid |
| `created_at` | Date | ✅ | Thời điểm tạo |
| `updated_at` | Date | ✅ | Thời điểm cập nhật |

**Business Rules:**
- Chỉ tạo session cho course `published` và `price > 0`.
- Frontend không gửi `amount`; backend lấy từ course.
- Session `expired/cancelled` không được confirm.
- Confirm session phải idempotent, không tạo nhiều enrollment.
- Không lưu thông tin thẻ, tài khoản ngân hàng hoặc giao dịch ngân hàng thật trong MVP.

---

## 9. Collection: `lesson_progress`

> **Mô tả:** Theo dõi tiến độ từng lesson của Learner trong một enrollment.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `enrollment_id` | ObjectId | ✅ | Tham chiếu `enrollments._id` |
| `learner_id` | ObjectId | ✅ | Tham chiếu `users._id`, denormalized |
| `lesson_id` | ObjectId | ✅ | Tham chiếu `lessons._id` |
| `is_completed` | Boolean | ✅ | Bài học đã hoàn thành |
| `last_position_sec` | Number | ❌ | Vị trí dừng video |
| `completed_at` | Date | ❌ | Thời điểm hoàn thành |
| `updated_at` | Date | ✅ | Thời điểm cập nhật |

**Business Rules:**
- Unique `(enrollment_id, lesson_id)`.
- Public API không cho revert `is_completed` từ `true` về `false`.
- `last_position_sec` không được lớn hơn duration video thực tế.

---

## 10. Collection: `messages`

> **Mô tả:** Lưu tin nhắn trực tiếp giữa Learner và Instructor trong phạm vi một khóa học.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `sender_id` | ObjectId | ✅ | Tham chiếu `users._id` |
| `receiver_id` | ObjectId | ✅ | Tham chiếu `users._id` |
| `course_id` | ObjectId | ✅ | Tham chiếu `courses._id` |
| `content` | String | ✅ | Nội dung tin nhắn, 1-2000 ký tự |
| `is_read` | Boolean | ✅ | Người nhận đã đọc |
| `moderation_status` | String | ✅ | Enum: `visible`, `hidden`, `flagged`; mặc định `visible` |
| `deleted_at` | Date | ❌ | Soft delete nếu cần ẩn khỏi UI |
| `sent_at` | Date | ✅ | Thời điểm gửi |

**Business Rules:**
- Learner chỉ nhắn với Instructor của course đã enroll.
- Instructor chỉ nhắn với Learner trong course mình sở hữu.
- Tin nhắn bị ẩn không hiển thị trong conversation thông thường nhưng vẫn có thể giữ để audit/support.

---

## 11. Collection: `support_tickets`

> **Mô tả:** Quản lý yêu cầu hỗ trợ từ Learner hoặc Instructor gửi đến Admin.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `created_by` | ObjectId | ✅ | Tham chiếu `users._id` |
| `subject` | String | ✅ | Tiêu đề ticket, 10-200 ký tự |
| `description` | String | ✅ | Mô tả vấn đề, tối thiểu 20 ký tự |
| `category` | String | ✅ | Enum: `technical`, `billing`, `content`, `account`, `other` |
| `status` | String | ✅ | Enum: `open`, `in_progress`, `resolved`, `closed` |
| `priority` | String | ✅ | Enum: `low`, `medium`, `high`, `urgent` |
| `assigned_to` | ObjectId | ❌ | Admin phụ trách xử lý; future có thể mở rộng support role |
| `resolved_at` | Date | ❌ | Thời điểm resolve |
| `created_at` | Date | ✅ | Thời điểm tạo |
| `updated_at` | Date | ✅ | Thời điểm cập nhật |

**Business Rules:**
- Ticket mới mặc định `status = open`, `priority = medium`.
- Chuyển `open -> in_progress` phải có `assigned_to`.
- Chuyển `resolved -> closed` là trạng thái cuối trong MVP.

---

## 12. Collection: `notifications`

> **Mô tả:** Lưu thông báo gửi đến từng người dùng.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `user_id` | ObjectId | ✅ | Tham chiếu `users._id` |
| `type` | String | ✅ | Enum: `enrollment`, `message`, `ticket_update`, `course_complete`, `system` |
| `title` | String | ✅ | Tiêu đề ngắn, tối đa 150 ký tự |
| `body` | String | ✅ | Nội dung thông báo, tối đa 1000 ký tự |
| `ref_id` | ObjectId | ❌ | ID document liên quan |
| `ref_type` | String | ❌ | Enum target liên quan |
| `is_read` | Boolean | ✅ | Đã đọc hay chưa |
| `read_at` | Date | ❌ | Thời điểm đọc |
| `expires_at` | Date | ❌ | Thời điểm được phép purge |
| `created_at` | Date | ✅ | Thời điểm tạo |

**Business Rules:**
- `markNotificationRead` set `is_read = true` và `read_at`.
- Notification quá retention 90 ngày được purge bằng job/TTL theo policy.

---

## 13. Collection: `upload_assets`

> **Mô tả:** Lưu metadata file upload để kiểm soát ownership, attach flow, cleanup orphan và audit file storage.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `owner_id` | ObjectId | ✅ | User upload file |
| `purpose` | String | ✅ | Enum: `avatar`, `course_thumbnail`, `lesson_video`, `lesson_thumbnail`, `attachment` |
| `storage_provider` | String | ✅ | `local`, `cloudinary`, `s3`, `other` |
| `public_id` | String | ✅ | ID/key trên storage provider, unique |
| `url` | String | ✅ | URL trả về cho client/API |
| `mime_type` | String | ✅ | MIME đã validate |
| `size_bytes` | Number | ✅ | Dung lượng file |
| `checksum` | String | ❌ | Hash file nếu provider hỗ trợ |
| `status` | String | ✅ | Enum: `uploaded`, `attached`, `orphaned`, `deleted`, `quarantined` |
| `attached_to` | Object | ❌ | `{ entity_type, entity_id, field }` |
| `expires_at` | Date | ❌ | Thời điểm cleanup nếu orphan |
| `created_at` | Date | ✅ | Thời điểm upload |
| `updated_at` | Date | ✅ | Thời điểm cập nhật |

**Business Rules:**
- Upload chỉ tạo asset metadata, còn attach vào user/course/lesson phải qua GraphQL mutation.
- Asset `uploaded` chưa attach quá 24 giờ chuyển `orphaned` và bị cleanup.
- Chỉ owner hoặc Admin được attach/delete asset.
- File bị nghi ngờ malware đặt `quarantined` và không được attach.

---

## 14. Collection: `audit_logs`

> **Mô tả:** Ghi lại hành động quan trọng phục vụ kiểm tra, bảo mật, debug và truy vết incident.

| Thuộc Tính | Kiểu Dữ Liệu | Bắt Buộc | Mô Tả |
|---|---|---:|---|
| `_id` | ObjectId | ✅ | Khóa chính |
| `actor_id` | ObjectId | ✅ | User thực hiện hành động |
| `action` | String | ✅ | Controlled action, ví dụ `publish_course`, `toggle_user_active` |
| `target_type` | String | ✅ | Controlled target, ví dụ `course`, `user`, `ticket` |
| `target_id` | ObjectId | ✅ | ID đối tượng bị tác động |
| `metadata` | Object | ❌ | before/after/reason/context |
| `ip_address` | String | ❌ | IP request |
| `user_agent` | String | ❌ | User agent request |
| `request_id` | String | ✅ | Correlation ID của request |
| `created_at` | Date | ✅ | Thời điểm hành động |

**Business Rules:**
- Audit log là append-only, không có API update/delete.
- Không lưu password, raw token, nội dung file hoặc dữ liệu nhạy cảm không cần thiết.
- Admin destructive action phải có audit log.

---

## 🔒 Controlled Values

| Field | Giá trị hợp lệ |
|---|---|
| `users.roles` | `admin`, `instructor`, `learner` |
| `courses.level` | `beginner`, `intermediate`, `advanced` |
| `courses.category` | `technology`, `business`, `design`, `marketing`, `data_science`, `language`, `personal_development`, `other` |
| `courses.status` | `draft`, `published`, `archived` |
| `lessons.type` | `video`, `flashcard`, `article` |
| `enrollments.status` | `active`, `completed`, `cancelled` |
| `payment_sessions.status` | `pending`, `paid`, `expired`, `cancelled` |
| `messages.moderation_status` | `visible`, `hidden`, `flagged` |
| `support_tickets.category` | `technical`, `billing`, `content`, `account`, `other` |
| `support_tickets.status` | `open`, `in_progress`, `resolved`, `closed` |
| `support_tickets.priority` | `low`, `medium`, `high`, `urgent` |
| `notifications.type` | `enrollment`, `message`, `ticket_update`, `course_complete`, `system` |
| `notifications.ref_type` | `course`, `lesson`, `enrollment`, `message`, `support_ticket`, `user`, `system` |
| `upload_assets.purpose` | `avatar`, `course_thumbnail`, `lesson_video`, `lesson_thumbnail`, `attachment` |
| `upload_assets.status` | `uploaded`, `attached`, `orphaned`, `deleted`, `quarantined` |
| `audit_logs.target_type` | `user`, `course`, `section`, `lesson`, `enrollment`, `message`, `support_ticket`, `notification`, `upload_asset`, `system` |

---

## 🔑 Indexes Quan Trọng

| Collection | Index | Lý Do |
|---|---|---|
| `users` | `email` unique | Chống trùng tài khoản |
| `refresh_tokens` | `token_hash` unique, `expires_at` TTL, `user_id + revoked_at` | Refresh/revoke nhanh |
| `password_reset_tokens` | `token_hash` unique, `expires_at` TTL, `user_id + used_at` | Reset password một lần |
| `courses` | `status + category + level`, `instructor_id + status`, text search | Listing/search course |
| `sections` | `course_id + order` unique | Thứ tự section |
| `lessons` | `section_id + order` unique, `course_id` | Lấy lesson theo section/course |
| `enrollments` | `learner_id + course_id` unique, `learner_id + status`, `course_id + status` | My learning và course stats |
| `payment_sessions` | `learner_id + course_id + status`, `expires_at`, `enrollment_id` | Checkout mô phỏng, expire session |
| `lesson_progress` | `enrollment_id + lesson_id` unique, `learner_id + lesson_id` | Tiến độ từng bài |
| `messages` | `course_id + sender_id + receiver_id + sent_at`, `receiver_id + is_read` | Conversation và unread count |
| `support_tickets` | `created_by + created_at`, `status + priority + created_at`, `assigned_to + status` | Ticket list/admin queue |
| `notifications` | `user_id + is_read + created_at`, `expires_at` TTL hoặc purge job | Notification center |
| `upload_assets` | `public_id` unique, `owner_id + status`, `status + expires_at` | Attach/cleanup upload |
| `audit_logs` | `actor_id + created_at`, `target_type + target_id`, `request_id`, `created_at` | Truy vết audit |

Chi tiết query/index nằm tại [Database-Indexes-And-Queries.md](./Database-Indexes-And-Queries.md).

---

## ♻️ Data Lifecycle & Retention

| Dữ liệu | Lifecycle |
|---|---|
| `users` | Không hard delete mặc định; deactivate/anonymize theo privacy policy |
| `refresh_tokens` | TTL theo `expires_at`, revoke khi logout/change password/reset password/user lock |
| `password_reset_tokens` | TTL 15 phút, set `used_at` sau khi dùng |
| `courses` | Draft có thể xóa nếu chưa có enrollment; published/enrolled thì archive |
| `sections`, `lessons` | Xóa/cascade chỉ cho draft hoặc nội dung chưa phát sinh học tập |
| `enrollments`, `lesson_progress` | Giữ theo vòng đời user/course; reset progress khi re-enroll từ cancelled |
| `payment_sessions` | Pending session hết hạn thì chuyển `expired`; có thể purge sau retention ngắn nếu không cần audit |
| `messages` | Soft delete/hide nếu cần; retention 1-2 năm theo policy |
| `support_tickets` | Retention 1-2 năm, archive/anonymize nếu cần |
| `notifications` | Purge sau 90 ngày |
| `upload_assets` | Cleanup orphan sau 24 giờ, xóa file storage khi asset `deleted` |
| `audit_logs` | Append-only, giữ tối thiểu 1 năm |

---

## 📋 Bảng Tổng Hợp Các Collection

| # | Collection | Chức Năng Chính | Module |
|---|---|---|---|
| 1 | `users` | Người dùng, phân quyền, trạng thái account | M2 |
| 2 | `refresh_tokens` | Refresh session, revoke, rotation | M2 |
| 3 | `password_reset_tokens` | Reset mật khẩu one-time | M2 |
| 4 | `courses` | Thông tin khóa học | M1 |
| 5 | `sections` | Chương/chủ đề trong khóa học | M1 |
| 6 | `lessons` | Bài học video/flashcard/article | M1 |
| 7 | `enrollments` | Đăng ký khóa học, tiến độ tổng thể | M3 |
| 8 | `payment_sessions` | Phiên thanh toán mô phỏng cho khóa trả phí | M3 |
| 9 | `lesson_progress` | Tiến độ từng bài học | M3 |
| 10 | `messages` | Tin nhắn Learner - Instructor | M6 |
| 11 | `support_tickets` | Yêu cầu hỗ trợ | M8 |
| 12 | `notifications` | Thông báo hệ thống | M8 |
| 13 | `upload_assets` | Metadata upload và cleanup orphan | M1/M8 |
| 14 | `audit_logs` | Lịch sử hành động hệ thống | M8 |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
