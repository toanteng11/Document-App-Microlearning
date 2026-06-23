# User Journey Map - Microlearning App

> **Mục đích:** Mô tả hành trình trải nghiệm của từng actor khi tương tác với hệ thống, bao gồm mục tiêu, bước chính, điểm đau, cơ hội cải thiện và liên kết sang flow triển khai.  
> **Nguồn:** `../00-overview/Problem-context.md`, `../01-requirements`, `../03-user-flows/User-Flow.md`, `../05-ui-ux/Screen-List.md`.  
> **Phiên bản:** 1.1 | **Ngày cập nhật:** 22/06/2026 | **Tác giả:** Business Analyst

---

## 1. Tổng Quan Actor

| Actor | Mục tiêu chính | Tần suất dự kiến | Phase |
|---|---|---|---|
| Guest | Tìm hiểu khóa học, xem preview, quyết định đăng ký | Không thường xuyên đến hằng tuần | MVP |
| Learner | Enroll, học bài ngắn, theo dõi tiến độ, nhận hỗ trợ | Hằng ngày/hằng tuần | MVP |
| Instructor | Tạo khóa học, upload nội dung, publish, hỗ trợ learner | Hằng tuần | MVP |
| Admin | Quản lý người dùng, course, ticket, audit, vận hành | Hằng ngày | MVP |
| System | Tự động hóa token, progress, notification, audit, cleanup | Liên tục/định kỳ | MVP/Production |

---

## 2. Guest Journey

> "Tôi muốn xem nền tảng có khóa học phù hợp không trước khi tạo tài khoản."

### 2.1. Mục Tiêu

- Xem được khóa học published mà không cần đăng nhập.
- Tìm kiếm/lọc khóa học theo nhu cầu.
- Xem chi tiết course, outline và free preview.
- Đăng ký hoặc đăng nhập khi quyết định enroll.

### 2.2. Hành Trình

```mermaid
journey
    title Guest Journey
    section Discovery
      Mở trang chủ: 4: Guest
      Duyệt khóa học nổi bật: 4: Guest
      Tìm kiếm và lọc course: 4: Guest
    section Evaluation
      Xem course detail: 5: Guest
      Xem outline và instructor: 4: Guest
      Xem free preview: 5: Guest
    section Conversion
      Nhấn enroll: 4: Guest
      Được redirect login/register với next URL: 3: Guest
      Đăng nhập xong quay lại course: 5: Guest
```

### 2.3. Pain Point & Cơ Hội

| Pain point | Cơ hội cải thiện |
|---|---|
| Không biết course có phù hợp không | Course detail rõ mục tiêu, level, outline, preview |
| Bị bắt đăng nhập quá sớm | Cho browse/search/preview trước khi auth |
| Đăng nhập xong mất ngữ cảnh | Dùng `next` redirect để quay lại course |
| Course trả phí trong MVP | Hiển thị checkout mô phỏng rõ ràng, có số tiền và countdown |

### 2.4. Mapping

| Thành phần | Mapping |
|---|---|
| Flow | Flow 02 - Guest Browse, Search & Free Preview |
| Screen | `SCR-CMN-01`, `SCR-CMN-02`, `SCR-CMN-03`, `SCR-AUTH-01`, `SCR-AUTH-02` |
| API | `getPublishedCourses`, `searchCourses`, `getCourseById`, `getFreePreviewLesson` |

---

## 3. Learner Journey

> "Tôi muốn học từng bài ngắn, tiếp tục được từ chỗ đã dừng và biết rõ mình đã hoàn thành bao nhiêu."

### 3.1. Mục Tiêu

- Đăng ký khóa học miễn phí nhanh chóng.
- Học video/flashcard/article theo tiến độ cá nhân.
- Resume video và nhìn thấy progress rõ ràng.
- Nhắn Instructor hoặc tạo support ticket khi cần.
- Nhận notification cho các sự kiện quan trọng.

### 3.2. Hành Trình

```mermaid
journey
    title Learner Journey
    section Onboarding
      Đăng ký hoặc đăng nhập: 4: Learner
      Cập nhật hồ sơ cá nhân: 4: Learner
    section Enrollment
      Xem course detail: 5: Learner
      Enroll khóa miễn phí: 5: Learner
      Thanh toán mô phỏng course trả phí: 4: Learner
    section Learning
      Mở dashboard học tập: 5: Learner
      Tiếp tục lesson đang học dở: 5: Learner
      Học video và resume vị trí: 5: Learner
      Học flashcard/article: 4: Learner
      Mark lesson complete: 5: Learner
      Xem progress từng section: 5: Learner
    section Support
      Nhắn Instructor: 4: Learner
      Tạo support ticket: 4: Learner
      Nhận notification phản hồi: 5: Learner
    section Completion
      Hoàn thành 100% course: 5: Learner
      Nhận notification hoàn thành: 5: Learner
```

### 3.3. Pain Point & Cơ Hội

| Pain point | Cơ hội cải thiện |
|---|---|
| Quên đang học tới đâu | Dashboard có continue learning và last accessed |
| Mất vị trí video | Auto save video position mỗi 10 giây |
| Không hiểu bài nhưng không biết hỏi ai | Inbox theo course với Instructor |
| Không biết ticket xử lý tới đâu | Ticket history + notification theo lifecycle |
| Paid course chưa tích hợp ngân hàng thật | Checkout mô phỏng ghi rõ trạng thái MVP, không yêu cầu nhập thông tin thẻ/ngân hàng |

### 3.4. Mapping

| Thành phần | Mapping |
|---|---|
| Flow | Flow 01, 03, 04, 05, 06, 11 |
| Screen | `SCR-LRN-01..09`, `SCR-CMN-03..05` |
| API | `enrollCourse`, `getMyEnrollments`, `getCourseProgress`, `getLessonById`, `markLessonComplete`, `sendMessage`, `createSupportTicket`, notification APIs |
| Data | `enrollments`, `lesson_progress`, `messages`, `support_tickets`, `notifications` |

---

## 4. Instructor Journey

> "Tôi muốn tạo khóa học rõ cấu trúc, upload nội dung dễ dàng và theo dõi learner học như thế nào."

### 4.1. Mục Tiêu

- Có quyền Instructor và truy cập dashboard riêng.
- Tạo course draft, section, lesson theo 3 loại nội dung.
- Upload thumbnail/video có progress và có asset tracking.
- Publish course khi đủ điều kiện.
- Xem thống kê, trả lời learner và cập nhật nội dung an toàn.

### 4.2. Hành Trình

```mermaid
journey
    title Instructor Journey
    section Access
      Đăng nhập vào dashboard Instructor: 5: Instructor
      Quản lý hồ sơ/avatar: 4: Instructor
    section Authoring
      Tạo course draft: 5: Instructor
      Upload thumbnail: 4: Instructor
      Tạo section: 5: Instructor
      Tạo video lesson và upload video: 3: Instructor
      Tạo flashcard lesson: 5: Instructor
      Tạo article lesson: 4: Instructor
      Sắp xếp section/lesson: 4: Instructor
    section Publish
      Preview course: 5: Instructor
      Publish khi đủ điều kiện: 5: Instructor
      Course xuất hiện public catalog: 5: Instructor
    section Operation
      Xem course stats: 4: Instructor
      Trả lời tin nhắn learner: 4: Instructor
      Sửa nội dung an toàn: 4: Instructor
      Bị chặn hard delete khi đã có progress: 3: Instructor
```

### 4.3. Pain Point & Cơ Hội

| Pain point | Cơ hội cải thiện |
|---|---|
| Upload video lâu hoặc lỗi | Progress bar, retry, `asset_id`, trạng thái upload rõ |
| Không biết course đã đủ publish chưa | Publish checklist: có section, có lesson, field hợp lệ |
| Sợ sửa/xóa làm mất dữ liệu learner | Safe delete rule, archive course, cảnh báo trước thao tác rủi ro |
| Không biết learner rớt ở bài nào | Course stats có completion/drop-off |
| Tin nhắn lẫn giữa nhiều course | Conversation gắn course context |

### 4.4. Mapping

| Thành phần | Mapping |
|---|---|
| Flow | Flow 07, 08, 05, 06 |
| Screen | `SCR-INS-01..11`, `SCR-CMN-04..05` |
| API | `createCourse`, `updateCourse`, section/lesson mutations, upload endpoints, `publishCourse`, `getCourseStats`, messaging APIs |
| Data | `courses`, `sections`, `lessons`, `upload_assets`, `messages`, `enrollments`, `lesson_progress` |

---

## 5. Admin Journey

> "Tôi cần vận hành nền tảng an toàn, biết ai làm gì, xử lý ticket và kiểm soát nội dung vi phạm."

### 5.1. Mục Tiêu

- Theo dõi dashboard vận hành.
- Quản lý user, role và trạng thái active.
- Kiểm soát course published/draft/archived.
- Xử lý support ticket theo trạng thái.
- Tra cứu audit log khi có sự cố.
- Chuẩn bị moderation/privacy/ops cho production.

### 5.2. Hành Trình

```mermaid
journey
    title Admin Journey
    section Daily Ops
      Đăng nhập admin: 5: Admin
      Xem dashboard tổng quan: 5: Admin
      Kiểm tra ticket mở: 4: Admin
    section User Control
      Tìm kiếm user: 4: Admin
      Thay đổi role hợp lệ: 4: Admin
      Bị chặn nếu mất admin cuối cùng: 3: Admin
      Khóa/mở tài khoản: 4: Admin
      Xem audit của hành động: 5: Admin
    section Course Ops
      Xem tất cả course: 4: Admin
      Mở course detail: 4: Admin
      Archive course vi phạm: 3: Admin
      Gửi notification cho owner: 4: Admin
    section Support
      Lọc ticket theo priority/status: 4: Admin
      Assign ticket: 4: Admin
      Resolve/close ticket: 5: Admin
    section Production
      Tra cứu audit log: 5: Admin
      Theo dõi job/backup/incident evidence: 3: Admin
```

### 5.3. Pain Point & Cơ Hội

| Pain point | Cơ hội cải thiện |
|---|---|
| Admin action có rủi ro cao | Confirm dialog, reason field, audit bắt buộc |
| Ticket dễ bị tồn đọng | Filter theo status/priority/assignee |
| Nội dung vi phạm cần xử lý nhanh | Archive course trong MVP, moderation queue P1 |
| Khó điều tra ai đã làm gì | Audit log có actor/action/target/requestId |
| Production cần bằng chứng vận hành | Health/status, backup/restore evidence, incident logs |

### 5.4. Mapping

| Thành phần | Mapping |
|---|---|
| Flow | Flow 09, 10, 06, 11, 12 |
| Screen | `SCR-ADM-01..08`, `SCR-CMN-05` |
| API | `getAllUsers`, `updateUserRole`, `toggleUserActive`, `getAllCoursesAdmin`, `archiveCourse`, ticket APIs, audit APIs |
| Data | `users`, `courses`, `support_tickets`, `audit_logs`, `notifications` |

---

## 6. System Journey

> "Tôi cần tự động xử lý tác vụ nền để hệ thống nhất quán, an toàn và dễ vận hành."

### 6.1. Mục Tiêu

- Recalculate progress sau khi learner hoàn thành lesson.
- Tạo notification cho event quan trọng.
- Ghi audit cho admin/security/moderation/privacy action.
- Cleanup token/upload/notification theo retention.
- Cung cấp health/status và evidence phục vụ production.

### 6.2. Hành Trình

```mermaid
journey
    title System Journey
    section Event Driven
      Nhận event enrollment/message/ticket/course complete: 5: System
      Tạo notification đúng recipient: 5: System
      Ghi audit khi action yêu cầu: 5: System
    section Progress
      Nhận markLessonComplete: 5: System
      Tính progress_percent: 5: System
      Chuyển enrollment completed: 5: System
    section Maintenance
      Purge expired tokens: 5: System
      Cleanup orphan uploads: 4: System
      Purge old notifications: 4: System
      Archive audit theo retention: 3: System
    section Operations
      Health check: 5: System
      Ghi log/metric: 5: System
      Alert khi job fail: 4: System
```

### 6.3. Pain Point & Cơ Hội

| Pain point | Cơ hội cải thiện |
|---|---|
| Side effect thất bại âm thầm | Log/metric/alert với requestId/jobId |
| Upload rác làm tăng storage | `upload_assets` + cleanup orphan upload |
| Notification phình dữ liệu | Retention + purge job |
| Audit bị sửa/xóa | Append-only audit, archive theo policy |
| Production không biết hệ thống khỏe không | Health/status endpoint và observability baseline |

### 6.4. Mapping

| Thành phần | Mapping |
|---|---|
| Flow | Flow 04, 11, 12, 13 |
| API/Hook | Progress service, notification service, audit service, cleanup jobs, health/status |
| Data | `lesson_progress`, `enrollments`, `notifications`, `audit_logs`, `upload_assets`, token collections |

---

## 7. Journey Comparison

| Tiêu chí | Guest | Learner | Instructor | Admin | System |
|---|---|---|---|---|---|
| Mục tiêu chính | Đánh giá course | Học và hoàn thành | Tạo và quản lý course | Vận hành an toàn | Tự động hóa và duy trì nhất quán |
| Điểm thành công | Đăng ký/enroll | Hoàn thành lesson/course | Course published, learner học tốt | Ticket/user/course được xử lý đúng | Job/event chạy ổn định |
| Điểm đau lớn | Bị bắt đăng nhập sớm | Mất tiến độ/hỗ trợ chậm | Upload/safe edit | Quá tải ticket/audit khó tìm | Job fail âm thầm |
| Flow liên quan | 01, 02 | 03, 04, 05, 06, 11 | 05, 06, 07, 08 | 06, 09, 10, 11, 12 | 04, 11, 12 |
| Phase chính | MVP | MVP/P1 | MVP/P1 | MVP/Production | MVP/Production |

---

## 8. Liên Kết Với Tài Liệu Khác

| Nhu cầu | Tài liệu |
|---|---|
| Luồng thao tác chi tiết | [User-Flow.md](./User-Flow.md) |
| Actor và use case | [Use-Case-Diagram.md](../01-requirements/Use-Case-Diagram.md) |
| Business rules | [Business-Rules.md](../01-requirements/Business-Rules.md) |
| Functional requirements | [Functional-Requirements.md](../01-requirements/Functional-Requirements.md) |
| Screen list | [Screen-List.md](../05-ui-ux/Screen-List.md) |
| Route map frontend | [Route-Map.md](../09-frontend-implementation/Route-Map.md) |
| Traceability | [Traceability-Matrix.md](../07-production-readiness/Traceability-Matrix.md) |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
