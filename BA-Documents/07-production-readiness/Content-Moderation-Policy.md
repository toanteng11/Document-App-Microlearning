# Content Moderation Policy

> **Mục đích:** Xác định quy tắc kiểm duyệt nội dung khóa học, tin nhắn và support ticket trước khi public production.  
> **Phạm vi:** Course, lesson video/article/flashcard, thumbnail, message, support ticket.
> **Scope decision:** MVP hỗ trợ post-moderation bằng admin archive course và support ticket category `content`; report queue/moderator role là P1.

---

## 1. Moderation Principles

| Nguyên tắc | Mô tả |
|---|---|
| Bảo vệ người học | Nội dung độc hại, lừa đảo, vi phạm pháp luật hoặc gây hại phải bị xử lý |
| Không xóa vội dữ liệu vi phạm | Archive/hidden để giữ bằng chứng và audit |
| Minh bạch với instructor | Khi khóa học bị yêu cầu sửa, cần nêu lý do rõ |
| Có quyền khiếu nại | Instructor có thể gửi ticket nếu không đồng ý |
| Audit mọi hành động | Archive, reject, restore, warning đều phải có audit |

---

## 2. Prohibited Content

| Mã | Nhóm vi phạm | Ví dụ |
|---|---|---|
| `MOD-POL-001` | Nội dung bất hợp pháp | Hướng dẫn lừa đảo, xâm nhập trái phép, vi phạm pháp luật |
| `MOD-POL-002` | Nội dung thù ghét/quấy rối | Công kích nhóm người, bắt nạt, đe dọa |
| `MOD-POL-003` | Nội dung người lớn không phù hợp | Hình ảnh/video/miêu tả explicit ngoài phạm vi học tập |
| `MOD-POL-004` | Vi phạm bản quyền | Upload khóa học/video không có quyền sử dụng |
| `MOD-POL-005` | Spam/quảng cáo | Nội dung chỉ để kéo traffic, affiliate không minh bạch |
| `MOD-POL-006` | Thông tin sai lệch nguy hiểm | Y tế/tài chính/pháp lý gây hại nếu không có disclaimer |
| `MOD-POL-007` | Thu thập dữ liệu ngoài hệ thống | Yêu cầu learner gửi password/token/thông tin nhạy cảm |

---

## 3. Course Moderation Workflow

```mermaid
flowchart TD
    A[Instructor tạo course draft] --> B[Instructor nhấn Publish]
    B --> C{Moderation enabled?}
    C -- No --> D[Course published]
    C -- Yes --> E[Course pending_review]
    E --> F{Moderator/Admin review}
    F -- Approve --> D
    F -- Request changes --> G[Course changes_required]
    F -- Reject/Archive --> H[Course archived]
    G --> I[Instructor chỉnh sửa]
    I --> B
    H --> J[Instructor có thể tạo ticket khiếu nại]
```

Nếu MVP chưa có trạng thái `pending_review`, hệ thống có thể dùng `draft/published/archived` và bật moderation sau bằng feature flag.

---

## 4. Moderation Requirements

| Mã | Yêu cầu | Mức |
|---|---|---|
| `MOD-001` | Admin có thể archive khóa học vi phạm | P0 |
| `MOD-002` | Archive course phải yêu cầu lý do | P0 |
| `MOD-003` | Archive course phải ghi audit log | P0 |
| `MOD-004` | Course archived không xuất hiện ở catalog public | P0 |
| `MOD-005` | Instructor nhìn thấy trạng thái và lý do archive/request changes | P1 |
| `MOD-006` | Learner đã enroll thấy thông báo course không còn khả dụng nếu bị archive | P1 |
| `MOD-007` | Support ticket có category `content` hoặc tương đương | P1 |
| `MOD-008` | Tin nhắn bị report không được tự động xóa, cần review | P2 |
| `MOD-009` | File upload có thể bị quarantine nếu scan fail | P2 |

---

## 5. Evidence & Audit

| Hành động | Audit fields |
|---|---|
| Archive course | actorId, courseId, reason, previousStatus, timestamp |
| Restore course | actorId, courseId, reason, previousStatus, timestamp |
| Request changes | actorId, courseId, reason, checklist, timestamp |
| Reject content | actorId, courseId/lessonId, reason, timestamp |
| Report message/content | reporterId, targetId, category, timestamp |

---

## 6. User Communication

| Trường hợp | Message yêu cầu |
|---|---|
| Course bị archive | Nêu khóa học tạm ẩn vì vi phạm/chờ kiểm tra, tránh công bố chi tiết nhạy cảm |
| Instructor cần sửa | Nêu checklist lỗi, deadline nếu có |
| Learner bị ảnh hưởng | Thông báo khóa học tạm không khả dụng và hướng dẫn support |
| Khiếu nại | Tạo support ticket và SLA phản hồi |

---

## 7. Moderation Acceptance Criteria

| Scenario | Pass khi |
|---|---|
| Admin archive course | Course ẩn public, enrollment giữ nguyên, audit log có reason |
| Instructor xem course archived | Thấy trạng thái và lý do ở Course Studio |
| Learner mở course archived | Không vào học mới; thấy thông báo phù hợp |
| Course publish thiếu lesson | Không vào moderation, fail ngay theo `BR-COURSE-04/05` |
| User report content | Ticket/report được tạo và gán category content |
