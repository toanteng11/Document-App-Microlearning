# Data Retention, Backup & Recovery

> **Mục đích:** Đặt yêu cầu lưu giữ dữ liệu, backup, restore và recovery để giảm rủi ro mất dữ liệu production.  
> **Phạm vi:** MongoDB collections, file storage, audit logs, uploads, notifications.

---

## 1. Data Retention Matrix

| Dữ liệu | Collection/Storage | Retention đề xuất | Xử lý khi hết hạn |
|---|---|---|---|
| User account | `users` | Cho đến khi deactivate/anonymize | Soft delete/anonymize |
| Password reset token | `password_reset_tokens` | 15 phút hoặc sau khi dùng | Delete/purge |
| Refresh token | `refresh_tokens` | 7 ngày hoặc revoke | Delete/purge |
| Course content | `courses`, `sections`, `lessons`, file storage | Trong vòng đời course | Archive thay vì xóa nếu có enrollment |
| Enrollment | `enrollments` | Trong vòng đời account/course | Giữ hoặc anonymize theo request |
| Lesson progress | `lesson_progress` | Trong vòng đời enrollment | Reset khi re-enroll sau cancelled |
| Messages | `messages` | 1-2 năm hoặc policy riêng | Archive/anonymize nếu cần |
| Support tickets | `support_tickets` | 1-2 năm | Archive/anonymize |
| Notifications | `notifications` | 90 ngày | Auto purge theo `BR-NOTIF-06` |
| Audit logs | `audit_logs` | Tối thiểu 1 năm | Archive immutable |
| Upload files | `upload_assets` + cloud storage | Theo entity sở hữu | Cleanup orphan files và metadata |

---

## 2. Backup Requirements

| Mã | Yêu cầu | Target |
|---|---|---|
| `BACKUP-001` | Backup database tự động | Hằng ngày MVP, hourly khi thương mại |
| `BACKUP-002` | Backup phải mã hóa at-rest | Required |
| `BACKUP-003` | Backup lưu tách khỏi môi trường production chính | Required |
| `BACKUP-004` | Có retention cho backup | 7 daily + 4 weekly + 3 monthly đề xuất |
| `BACKUP-005` | Backup file storage hoặc đảm bảo storage provider có versioning | Required |
| `BACKUP-006` | Có alert khi backup fail hoặc quá RPO | Required |

---

## 3. Recovery Objectives

| Giai đoạn | RPO | RTO |
|---|---:|---:|
| MVP/demo | 24 giờ | 4 giờ |
| Early production | 4 giờ | 2 giờ |
| Commercial production | 1 giờ hoặc thấp hơn | 1 giờ hoặc thấp hơn |

---

## 4. Restore Drill

| Bước | Acceptance Criteria |
|---|---|
| Chọn backup snapshot | Xác định được timestamp và version |
| Restore vào môi trường test | Không ảnh hưởng production |
| Kiểm tra dữ liệu chính | Users, courses, enrollments, progress, tickets |
| Kiểm tra file references | Avatar/thumbnail/video URL còn hợp lệ |
| Kiểm tra audit | Audit logs còn nguyên vẹn |
| Ghi biên bản | Có thời gian restore thực tế và issue nếu có |

Restore drill tối thiểu mỗi quý cho production thật.

---

## 5. Orphan Data Cleanup

| Trường hợp | Cách xử lý |
|---|---|
| Upload thành công nhưng create lesson fail | Job cleanup `upload_assets` chưa attach và file không tham chiếu |
| Course draft bị xóa | Xóa thumbnail/video chưa dùng nếu không còn reference |
| User đổi avatar | Xóa avatar cũ sau grace period nếu không dùng |
| Notification quá 90 ngày | Scheduled purge |
| Reset token hết hạn | Scheduled purge |

---

## 6. Disaster Scenarios

| Scenario | Response |
|---|---|
| DB accidentally deleted | SEV-1, freeze writes, restore latest valid backup |
| Bad migration corrupt data | Stop deploy, rollback app, restore subset/full backup nếu cần |
| Storage provider outage | Degrade UI, thông báo upload tạm không khả dụng |
| Audit collection write fail | Dừng admin destructive operations |
| Region outage | Restore ở region khác nếu kiến trúc hỗ trợ |

---

## 7. Backup Go/No-Go

Không được Go production nếu thiếu một trong các điều kiện sau. Evidence cần được ghi trong `Production-Evidence-Checklist.md`.

| Gate | Điều kiện pass | Evidence |
|---|---|---|
| Backup tự động | Backup chạy theo lịch và có snapshot mới trong RPO | Backup timestamp, location, encryption |
| Restore drill | Restore staging/test thành công ít nhất một lần | Restore report, RTO/RPO thực tế |
| RPO/RTO | Team biết RPO/RTO thực tế, không chỉ target lý thuyết | Biên bản restore drill |
| Audit durability | Audit log có backup/retention/alert nếu write fail | Alert rule, audit retention evidence |
| File storage | Có backup/versioning/replication hoặc provider guarantee rõ | Vendor/config evidence |
