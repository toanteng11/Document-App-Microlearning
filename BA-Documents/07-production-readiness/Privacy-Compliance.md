# Privacy & Compliance Requirements

> **Mục đích:** Xác định yêu cầu quyền riêng tư và quản trị dữ liệu cá nhân trước khi đưa hệ thống lên production.  
> **Lưu ý:** Tài liệu này là baseline BA/SA, cần được legal review nếu sản phẩm vận hành thương mại hoặc thu thập dữ liệu người dùng thật.
> **Evidence:** Privacy notice, vendor list, data retention và legal/compliance sign-off cần được ghi trong `Production-Evidence-Checklist.md` nếu launch public.

---

## 1. Data Inventory

| Nhóm dữ liệu | Ví dụ | Mức nhạy cảm | Chủ sở hữu dữ liệu |
|---|---|---|---|
| Account identity | Họ tên, email, avatar, bio | Personal | User |
| Authentication | Password hash, refresh token hash, reset token hash | Sensitive | System |
| Learning data | Enrollment, lesson progress, completion, last video position | Personal/Behavioral | Learner |
| Authoring data | Course, section, lesson, video, article, flashcard | Content/IP | Instructor/System |
| Communication | Message content, support ticket content | Sensitive context | Sender/Receiver/System |
| Operational data | Audit log, IP, user agent, requestId | Security/Operational | System |
| Notification | Event message, read state | Personal | User |
| Upload metadata | File URL, public_id, MIME type, size, owner, attach target | Personal/Operational | User/System |

---

## 2. Privacy Requirements

| Mã | Yêu cầu | Mức | Acceptance Criteria |
|---|---|---|---|
| `PRIV-001` | Chỉ thu thập dữ liệu cần thiết cho mục đích học tập và vận hành | P0 | Form không yêu cầu trường thừa |
| `PRIV-002` | Người dùng xem được dữ liệu hồ sơ của mình | P0 | `getMyProfile` trả dữ liệu cá nhân hiện tại |
| `PRIV-003` | Người dùng cập nhật được tên, avatar, bio | P0 | Email không đổi nếu policy không cho phép |
| `PRIV-004` | Có cơ chế vô hiệu hóa tài khoản thay vì hard delete mặc định | P0 | `is_active=false`, giữ audit/enrollment cần thiết |
| `PRIV-005` | Có policy export dữ liệu nếu sản phẩm yêu cầu | P1 | User nhận file JSON/CSV theo phạm vi cho phép |
| `PRIV-006` | Có policy xóa/anonymize dữ liệu khi hết mục đích lưu trữ | P1 | Dữ liệu không còn cần thiết được anonymize hoặc purge |
| `PRIV-007` | Không log password, raw token, nội dung file upload | P0 | Log scanner không phát hiện secret/token |
| `PRIV-008` | Admin access vào dữ liệu nhạy cảm phải có lý do và audit | P0 | Audit log có reason cho action nhạy cảm |
| `PRIV-009` | Cookie/analytics phải có mô tả trong privacy notice nếu dùng | P1 | Người dùng biết loại cookie và mục đích |
| `PRIV-010` | Bên thứ ba lưu trữ file/email phải được liệt kê | P1 | Có danh sách vendor và loại dữ liệu chia sẻ |

---

## 3. Data Subject Rights Baseline

| Quyền | MVP behavior | Production behavior đề xuất |
|---|---|---|
| Xem dữ liệu cá nhân | Profile page | Thêm export request |
| Sửa dữ liệu cá nhân | Update profile | Giữ lịch sử thay đổi quan trọng nếu cần audit |
| Vô hiệu hóa tài khoản | Admin lock/user request thủ công | Self-service deactivation có xác nhận |
| Xóa dữ liệu | Chưa hard delete | Anonymize theo retention policy |
| Khiếu nại dữ liệu | Support ticket | Dedicated privacy request category |

---

## 4. Privacy By Design Trong UI

| Screen | Requirement |
|---|---|
| Register | Hiển thị link Terms/Privacy trước khi tạo tài khoản |
| Profile | Cho biết email không đổi được và lý do |
| Messages | Không hiển thị nội dung message cho admin mặc định |
| Support Ticket | Cảnh báo không nhập mật khẩu/token vào ticket |
| Admin User Detail | Hiển thị audit banner khi xem/sửa dữ liệu user |
| Upload | Nêu rõ file size/type và nơi lưu trữ nếu cần |

---

## 5. Retention Overview

| Dữ liệu | Retention mặc định | Ghi chú |
|---|---|---|
| Account | Đến khi user yêu cầu vô hiệu hóa/anonymize | Không hard delete nếu còn audit cần giữ |
| Password reset token | 15 phút hoặc sau khi dùng | Lưu dạng hash |
| Refresh token | 7 ngày hoặc đến khi revoke | Lưu hash/revocation state |
| Upload metadata/file | Theo entity sở hữu; orphan cleanup sau grace period | Lưu trong `upload_assets`, không log nội dung file |
| Notifications | 90 ngày | Theo `BR-NOTIF-06` |
| Audit logs | Tối thiểu 1 năm | Có thể dài hơn theo policy vận hành |
| Support tickets | 1-2 năm | Phụ thuộc support/compliance |
| Learning progress | Trong thời gian account/course còn hoạt động | Export/anonymize nếu user request |

---

## 6. Compliance Checklist

| Hạng mục | Trạng thái trước production |
|---|---|
| Privacy notice | Required |
| Terms of service | Required nếu public product |
| Data retention policy | Required |
| Vendor/data processor list | Required nếu dùng Cloudinary/email/logging SaaS |
| Incident notification process | Required |
| Data export/delete process | Required nếu có người dùng thật |
| Legal review | Required trước launch thương mại |
