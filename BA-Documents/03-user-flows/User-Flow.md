# User Flow - Microlearning App

> **Mục đích:** Mô tả luồng thao tác nghiệp vụ theo actor, màn hình, API và dữ liệu để BA, Frontend, Backend và QA cùng dùng khi triển khai.  
> **Nguồn:** `../00-overview/Problem-context.md`, `../01-requirements`, `../04-api-system`, `../05-ui-ux/Screen-List.md`, `../09-frontend-implementation/Route-Map.md`.  
> **Phiên bản:** 1.1 | **Ngày cập nhật:** 22/06/2026 | **Tác giả:** Business Analyst

---

## 1. Phạm Vi Cập Nhật

| Nhóm | Trạng thái | Ý nghĩa trong tài liệu này |
|---|---|---|
| MVP | Có thể dùng để code ngay | Đã có BR/FR, API, UI hoặc backend/frontend spec liên quan |
| P1 | Cần bổ sung API/UI/test trước khi code | Đã có yêu cầu định hướng, chưa đủ chi tiết triển khai |
| P2 | Roadmap tương lai | Không triển khai trong MVP, chỉ mô tả hành vi kỳ vọng |

Actor được dùng trong flow:

| Actor | Vai trò |
|---|---|
| Guest | Người chưa đăng nhập |
| Learner | Người học đã đăng nhập |
| Instructor | Người tạo và quản lý khóa học |
| Admin | Người vận hành/quản trị hệ thống |
| System | Tác nhân tự động: token, progress, notification, audit, cleanup job |

---

## 2. Flow 01 - Auth & Session [MVP]

```mermaid
flowchart TD
    A["Guest truy cập hệ thống"] --> B{"Muốn làm gì?"}
    B -->|"Đăng ký"| C["SCR-AUTH-02 Register"]
    B -->|"Đăng nhập"| D["SCR-AUTH-01 Login"]
    B -->|"Quên mật khẩu"| E["SCR-AUTH-03 Forgot Password"]

    C --> C1["Nhập name, email, password"]
    C1 --> C2{"Input hợp lệ và email chưa tồn tại?"}
    C2 -->|"Không"| C3["Hiển thị field error"] --> C1
    C2 -->|"Có"| C4["register<br/>Tạo user role learner"]
    C4 --> D

    D --> D1["Nhập email/password"]
    D1 --> D2{"Thông tin hợp lệ?"}
    D2 -->|"Không"| D3["Hiển thị lỗi an toàn"] --> D1
    D2 -->|"Có"| D4{"User active?"}
    D4 -->|"Không"| D5["Thông báo tài khoản bị khóa"]
    D4 -->|"Có"| D6["login<br/>Tạo access token + refresh token"]
    D6 --> D7{"Role ưu tiên"}
    D7 -->|"admin"| D8["Redirect /admin"]
    D7 -->|"instructor"| D9["Redirect /instructor"]
    D7 -->|"learner"| D10["Redirect /learn"]

    E --> E1["Nhập email"]
    E1 --> E2["forgotPassword<br/>Luôn trả message an toàn"]
    E2 --> F["SCR-AUTH-04 Reset Password"]
    F --> F1["Nhập token + password mới"]
    F1 --> F2{"Token hợp lệ/chưa hết hạn?"}
    F2 -->|"Không"| F3["Thông báo link không hợp lệ"]
    F2 -->|"Có"| F4["resetPassword<br/>Đổi password + revoke refresh tokens"]

    G["App load khi đã có refresh token"] --> G1{"Access token hết hạn?"}
    G1 -->|"Có"| G2["refreshToken"]
    G1 -->|"Không"| G3["Dùng session hiện tại"]
    H["User logout"] --> H1["logout<br/>Revoke refresh token + clear client state"]
```

| Thành phần | Chi tiết |
|---|---|
| API | `register`, `login`, `logout`, `refreshToken`, `forgotPassword`, `resetPassword`, `changePassword`, `me` |
| Screen | `SCR-AUTH-01..04`, `SCR-CMN-04` |
| Data | `users`, `refresh_tokens`, `password_reset_tokens`, `audit_logs` khi có hành động security/admin |
| Rule chính | Không lộ email tồn tại khi forgot password; user locked không đăng nhập; reset password revoke session cũ |

---

## 3. Flow 02 - Guest Browse, Search & Free Preview [MVP]

```mermaid
flowchart TD
    A["Guest mở Home<br/>SCR-CMN-01"] --> B["getPublishedCourses"]
    B --> C["Xem course nổi bật/danh mục"]
    C --> D["Search/Filter<br/>SCR-CMN-02"]
    D --> E["searchCourses/getPublishedCourses"]
    E --> F["Chọn course"]
    F --> G["Course Detail<br/>SCR-CMN-03"]
    G --> H{"Có free preview?"}
    H -->|"Có"| I["getFreePreviewLesson<br/>Xem lesson preview"]
    H -->|"Không"| J["Chỉ xem outline và thông tin course"]
    I --> K{"Muốn enroll?"}
    J --> K
    K -->|"Chưa đăng nhập"| L["Redirect /login?next=/courses/:id"]
    K -->|"Đã đăng nhập learner"| M["Sang Flow 03 - Enroll"]
    K -->|"Instructor/Admin"| N["Ẩn CTA enroll hoặc hiển thị view-only"]
```

| Thành phần | Chi tiết |
|---|---|
| API | `getPublishedCourses`, `searchCourses`, `getCourseById`, `getSectionsByCourse`, `getFreePreviewLesson` |
| Screen | `SCR-CMN-01`, `SCR-CMN-02`, `SCR-CMN-03` |
| Data | `courses`, `sections`, `lessons`, `users` |
| Rule chính | Chỉ course `published` xuất hiện công khai; preview chỉ mở cho lesson được đánh dấu free preview |

---

## 4. Flow 03 - Learner Enroll Course [MVP]

```mermaid
flowchart TD
    A["Learner ở Course Detail<br/>SCR-CMN-03"] --> B["checkEnrollment"]
    B --> C{"Đã enroll active/completed?"}
    C -->|"Có"| D["CTA: Tiếp tục học"]
    D --> E["Đi tới /learn/enrollments/:id/progress"]

    C -->|"Chưa"| F{"Course published?"}
    F -->|"Không"| F1["Không cho enroll<br/>Course unavailable"]
    F -->|"Có"| G{"Course miễn phí?"}
    G -->|"Không, price > 0"| H["createPaymentSession"]
    H --> H1["Checkout mô phỏng<br/>SCR-PAY-01"]
    H1 --> H2["Hiển thị số tiền + countdown"]
    H2 --> H3{"Learner bấm thanh toán trước khi hết hạn?"}
    H3 -->|"Không"| H4["Session expired<br/>Không tạo enrollment"]
    H3 -->|"Có"| H5["confirmPaymentSession"]
    H5 --> H6["Session paid + tạo enrollment active"]
    H6 --> N

    G -->|"Có"| I["enrollCourse"]
    I --> J{"Enrollment cũ cancelled?"}
    J -->|"Có"| K["Re-activate hoặc tạo lại theo rule reporting"]
    J -->|"Không"| L["Tạo enrollment mới"]
    K --> M["System tạo notification enrollment"]
    L --> M
    M --> N["Learner Dashboard<br/>SCR-LRN-01"]
```

| Thành phần | Chi tiết |
|---|---|
| API | `checkEnrollment`, `enrollCourse`, `createPaymentSession`, `getPaymentSession`, `confirmPaymentSession`, `getMyEnrollments`, `getEnrollmentDetail` |
| Screen | `SCR-CMN-03`, `SCR-PAY-01`, `SCR-LRN-01`, `SCR-LRN-02`, `SCR-LRN-06` |
| Data | `enrollments`, `payment_sessions`, `courses`, `notifications`, `audit_logs` nếu có admin/system policy |
| Rule chính | Course free enroll ngay; course paid cần payment session mô phỏng thành công; duplicate active enrollment bị chặn |

---

## 5. Flow 04 - Learner Learning & Progress [MVP]

```mermaid
flowchart TD
    A["Learner Dashboard<br/>SCR-LRN-01"] --> B["getMyEnrollments"]
    B --> C["Chọn course đang học<br/>SCR-LRN-02"]
    C --> D["getCourseProgress<br/>SCR-LRN-06"]
    D --> E["Chọn lesson tiếp theo"]
    E --> F{"Learner có quyền học lesson?"}
    F -->|"Không"| F1["403/Locked lesson state"]
    F -->|"Có"| G{"Lesson type"}

    G -->|"video"| H["SCR-LRN-03 Video Player"]
    H --> H1["getLessonById + getLessonProgress"]
    H1 --> H2["Resume từ last_position_sec"]
    H2 --> H3["updateVideoPosition mỗi 10 giây"]
    H3 --> H4{"Đạt ngưỡng xem video?"}
    H4 -->|"Chưa"| H3
    H4 -->|"Có"| K["Cho phép Mark Complete"]

    G -->|"flashcard"| I["SCR-LRN-04 Flashcard Player"]
    I --> I1["Xem/lật đủ nội dung"] --> K

    G -->|"article"| J["SCR-LRN-05 Article Reader"]
    J --> J1["Đọc nội dung đã sanitize"] --> K

    K --> L["markLessonComplete"]
    L --> M["System cập nhật lesson_progress"]
    M --> N["System tính progress_percent"]
    N --> O{"Course đạt 100%?"}
    O -->|"Không"| P["Đề xuất lesson tiếp theo"]
    O -->|"Có"| Q["Enrollment status = completed"]
    Q --> R["System tạo notification course_complete"]
```

| Thành phần | Chi tiết |
|---|---|
| API | `getMyEnrollments`, `getEnrollmentDetail`, `getCourseProgress`, `getLessonById`, `getLessonProgress`, `updateVideoPosition`, `markLessonComplete` |
| Screen | `SCR-LRN-01..06` |
| Data | `enrollments`, `lesson_progress`, `lessons`, `notifications` |
| Rule chính | Video cần đạt ngưỡng xem; completion một chiều; progress tự tính từ lesson hoàn thành |

---

## 6. Flow 05 - Messaging Learner/Instructor [MVP]

```mermaid
flowchart TD
    A["Learner hoặc Instructor mở Inbox<br/>SCR-LRN-07 / SCR-INS-10"] --> B["getMyConversations"]
    B --> C["Chọn conversation theo course"]
    C --> D["getConversation"]
    D --> E["Soạn message"]
    E --> F{"Nội dung 1-2000 ký tự?"}
    F -->|"Không"| F1["Inline validation error"] --> E
    F -->|"Có"| G["sendMessage"]
    G --> H{"Có quyền nhắn trong course?"}
    H -->|"Không"| H1["FORBIDDEN"]
    H -->|"Có"| I["Tạo message moderation_status=visible"]
    I --> J["System tạo notification cho receiver"]
    J --> K["Receiver thấy unread badge"]
    K --> L["Receiver mở thread"]
    L --> M["markMessageRead"]
    M --> N["is_read=true, read_at=now"]
    I -. P1 .-> O["Report message nếu vi phạm"]
```

| Thành phần | Chi tiết |
|---|---|
| API | `sendMessage`, `getConversation`, `getMyConversations`, `markMessageRead`, `getUnreadMessageCount` |
| Screen | `SCR-LRN-07`, `SCR-INS-10`, `SCR-CMN-05` |
| Data | `messages`, `notifications`, `audit_logs` khi moderation/report |
| Rule chính | Learner chỉ nhắn Instructor của course đã enroll; Instructor chỉ nhắn Learner trong course mình sở hữu; Admin không đọc message tùy tiện |

---

## 7. Flow 06 - Support Ticket Lifecycle [MVP]

```mermaid
flowchart TD
    A["Authenticated user cần hỗ trợ"] --> B["Create Ticket<br/>SCR-LRN-08 / SCR-INS-11"]
    B --> C["Nhập title, category, description"]
    C --> D{"Input hợp lệ?"}
    D -->|"Không"| D1["Field errors"] --> C
    D -->|"Có"| E["createSupportTicket"]
    E --> F["Ticket status=open, priority=medium"]
    F --> G["System notification cho Admin"]

    G --> H["Admin Ticket Queue<br/>SCR-ADM-06"]
    H --> I["getAllTickets + filter"]
    I --> J["Ticket Detail<br/>SCR-ADM-07"]
    J --> K["assignTicket"]
    K --> L["status=in_progress<br/>assigned_to=admin"]
    L --> M["Ghi audit + notify owner"]
    M --> N["Admin xử lý"]
    N --> O{"Đã giải quyết?"}
    O -->|"Chưa"| N
    O -->|"Có"| P["resolveTicket"]
    P --> Q["status=resolved, resolved_at=now"]
    Q --> R["Notify owner"]
    R --> S{"Cần đóng ticket?"}
    S -->|"Có"| T["closeTicket<br/>status=closed"]
    S -->|"Không"| U["Giữ resolved"]
```

| Thành phần | Chi tiết |
|---|---|
| API | `createSupportTicket`, `getMyTickets`, `getTicketById`, `getAllTickets`, `assignTicket`, `resolveTicket`, `closeTicket` |
| Screen | `SCR-LRN-08`, `SCR-LRN-09`, `SCR-INS-11`, `SCR-ADM-06`, `SCR-ADM-07` |
| Data | `support_tickets`, `notifications`, `audit_logs` |
| Rule chính | Ticket đóng là trạng thái cuối trong MVP; assignment/resolve phải audit |

---

## 8. Flow 07 - Instructor Course Authoring, Upload & Publish [MVP]

```mermaid
flowchart TD
    A["Instructor Dashboard<br/>SCR-INS-01"] --> B["Create Course<br/>SCR-INS-03"]
    B --> C["Nhập title, description, category, level, price"]
    C --> D{"Input hợp lệ?"}
    D -->|"Không"| D1["Field errors"] --> C
    D -->|"Có"| E["createCourse<br/>status=draft"]
    E --> F{"Có thumbnail?"}
    F -->|"Có"| F1["POST /api/upload/thumbnail"]
    F1 --> F2["Tạo upload_assets<br/>Trả asset_id/url"]
    F2 --> F3["updateCourse attach thumbnail_url"]
    F -->|"Không"| G["Manage Content<br/>SCR-INS-05"]
    F3 --> G

    G --> H["createSection"]
    H --> I["createLesson theo type"]
    I --> J{"Lesson type"}
    J -->|"video"| K["POST /api/upload/video"]
    K --> K1["updateLesson attach video_url + asset_id"]
    J -->|"flashcard"| L["Nhập ít nhất 2 card"]
    J -->|"article"| M["Nhập rich text, sanitize"]
    K1 --> N["reorderSections/reorderLessons nếu cần"]
    L --> N
    M --> N
    N --> O["Đặt free preview"]
    O --> P["Preview lại course"]
    P --> Q{"Đủ điều kiện publish?"}
    Q -->|"Không"| Q1["Thiếu section/lesson hoặc validation lỗi"] --> G
    Q -->|"Có"| R["publishCourse"]
    R --> S["Course status=published"]
    S --> T["Course xuất hiện ở catalog"]
```

| Thành phần | Chi tiết |
|---|---|
| API | `createCourse`, `updateCourse`, `uploadCourseThumbnail`, `createSection`, `createLesson`, `uploadVideo`, `updateLesson`, `reorderSections`, `reorderLessons`, `publishCourse` |
| Screen | `SCR-INS-01..08`, `SCR-CMN-03` preview |
| Data | `courses`, `sections`, `lessons`, `upload_assets`, `audit_logs` nếu policy bật |
| Rule chính | MVP publish trực tiếp nếu đủ section/lesson; production có thể bật pre-review; upload phải attach vào entity sau khi upload |

---

## 9. Flow 08 - Instructor Manage Published Course [MVP]

```mermaid
flowchart TD
    A["Instructor My Courses<br/>SCR-INS-02"] --> B{"Chọn tác vụ"}
    B -->|"Xem thống kê"| C["Course Stats<br/>SCR-INS-09"]
    C --> C1["getCourseStats"]
    C1 --> C2["Xem enrollment, completion, drop-off"]
    C2 --> C3["Quyết định cải thiện lesson"]

    B -->|"Cập nhật nội dung"| D["Manage Content<br/>SCR-INS-05"]
    D --> E{"Loại thay đổi"}
    E -->|"Thêm lesson"| E1["createLesson + reorder nếu cần"]
    E -->|"Sửa lesson"| E2["updateLesson"]
    E -->|"Xóa section/lesson"| E3{"Safe delete allowed?"}
    E3 -->|"Course draft hoặc chưa có progress"| E4["deleteSection/deleteLesson"]
    E3 -->|"Đã published/có progress"| E5["Chặn hard delete<br/>Yêu cầu archive course hoặc sửa nội dung"]

    B -->|"Archive course"| F["archiveCourse"]
    F --> G["Course ẩn khỏi catalog<br/>Giữ enrollment/progress"]

    B -->|"Trả lời learner"| H["Messages<br/>SCR-INS-10"]
    H --> I["sendMessage + notification"]
```

| Thành phần | Chi tiết |
|---|---|
| API | `getMyCourses`, `getCourseStats`, `updateCourse`, `updateLesson`, `deleteLesson`, `deleteSection`, `archiveCourse`, `sendMessage` |
| Screen | `SCR-INS-02`, `SCR-INS-05`, `SCR-INS-09`, `SCR-INS-10` |
| Data | `courses`, `sections`, `lessons`, `enrollments`, `lesson_progress`, `messages` |
| Rule chính | Không hard delete nội dung đã có learner progress; archive không xóa progress |

---

## 10. Flow 09 - Admin User, Role & Account Control [MVP]

```mermaid
flowchart TD
    A["Admin Dashboard<br/>SCR-ADM-01"] --> B["Users<br/>SCR-ADM-02"]
    B --> C["getAllUsers + search/filter"]
    C --> D["User Detail<br/>SCR-ADM-03"]
    D --> E{"Chọn tác vụ"}

    E -->|"Đổi role"| F["updateUserRole"]
    F --> G{"Có làm mất admin cuối cùng?"}
    G -->|"Có"| G1["CONFLICT: Không được mất admin cuối cùng"]
    G -->|"Không"| H["Cập nhật roles"]
    H --> I["Ghi audit + notify user"]

    E -->|"Khóa/mở tài khoản"| J["toggleUserActive"]
    J --> K{"Admin tự khóa mình?"}
    K -->|"Có"| K1["CONFLICT: Không được self-lock"]
    K -->|"Không"| L["Cập nhật is_active"]
    L --> M{"Khóa tài khoản?"}
    M -->|"Có"| N["Revoke refresh tokens"]
    M -->|"Không"| O["Cho phép đăng nhập lại"]
    N --> P["Ghi audit + notify user"]
    O --> P
```

| Thành phần | Chi tiết |
|---|---|
| API | `getAllUsers`, `getUserById`, `updateUserRole`, `toggleUserActive`, `getAuditLogs` |
| Screen | `SCR-ADM-01`, `SCR-ADM-02`, `SCR-ADM-03`, `SCR-ADM-08` |
| Data | `users`, `refresh_tokens`, `notifications`, `audit_logs` |
| Rule chính | Không được mất admin cuối cùng; không self-lock; admin/security action phải audit |

---

## 11. Flow 10 - Admin Course Operations & Moderation Baseline [MVP/P1]

```mermaid
flowchart TD
    A["Admin Dashboard<br/>SCR-ADM-01"] --> B["Courses<br/>SCR-ADM-04"]
    B --> C["getAllCoursesAdmin + filter status/instructor/category"]
    C --> D["Course Detail Admin<br/>SCR-ADM-05"]
    D --> E{"Course vi phạm policy?"}
    E -->|"Không"| F["Giữ trạng thái hiện tại"]
    E -->|"Có"| G["archiveCourse với reason"]
    G --> H["Ghi audit"]
    H --> I["Notify Instructor nếu policy cho phép"]

    J["P1 Report Queue"] -.-> K["Xem report course/lesson/message/review"]
    K -.-> L{"Report hợp lệ?"}
    L -.->|"Không"| M["Reject report + audit"]
    L -.->|"Có"| N["Hide/archive/unhide target"]
    N -.-> O["Audit moderation + notify theo policy"]
```

| Thành phần | Chi tiết |
|---|---|
| API MVP | `getAllCoursesAdmin`, `getCourseById`, `archiveCourse`, `getAuditLogs` |
| API P1 | Future report/moderation APIs |
| Screen MVP | `SCR-ADM-04`, `SCR-ADM-05`, `SCR-ADM-08` |
| Screen P1 | Future moderation queue |
| Rule chính | MVP dùng post-moderation; Admin archive course vi phạm; P1 mới có report queue đầy đủ |

---

## 12. Flow 11 - Notification & Read State [MVP]

```mermaid
flowchart TD
    A["Business event xảy ra"] --> B{"Loại event"}
    B -->|"Enroll"| C["enrollment notification"]
    B -->|"Message"| D["message notification"]
    B -->|"Ticket update"| E["ticket_update notification"]
    B -->|"Course completed"| F["course_complete notification"]
    B -->|"Role/status changed"| G["system notification"]
    C --> H["System tạo notification"]
    D --> H
    E --> H
    F --> H
    G --> H
    H --> I["User mở Notifications<br/>SCR-CMN-05"]
    I --> J["getMyNotifications"]
    J --> K{"User thao tác"}
    K -->|"Mark one"| L["markNotificationRead"]
    K -->|"Mark all"| M["markAllNotificationsRead"]
    L --> N["set is_read=true, read_at=now"]
    M --> N
    O["System job"] --> P["Purge notification cũ theo retention"]
```

| Thành phần | Chi tiết |
|---|---|
| API | `getMyNotifications`, `getUnreadNotificationCount`, `markNotificationRead`, `markAllNotificationsRead` |
| Screen | `SCR-CMN-05`, badges trên dashboard/topbar |
| Data | `notifications` |
| Rule chính | User chỉ xem notification của mình; notification cũ purge theo retention |

---

## 13. Flow 12 - System Jobs, Upload Cleanup & Health [MVP/Production Baseline]

```mermaid
flowchart TD
    A["Scheduler/TTL/Manual ops trigger"] --> B{"Job type"}
    B -->|"Expired tokens"| C["Purge refresh/password reset tokens"]
    B -->|"Old notifications"| D["Purge notification cũ"]
    B -->|"Orphan uploads"| E["Cleanup upload_assets chưa attach"]
    B -->|"Audit retention"| F["Archive audit log theo policy"]
    B -->|"Backup evidence"| G["Kiểm tra backup/restore evidence"]
    B -->|"Health check"| H["Health/status endpoint"]

    C --> I{"Job thành công?"}
    D --> I
    E --> I
    F --> I
    G --> I
    H --> I
    I -->|"Có"| J["Ghi log/metric success"]
    I -->|"Không"| K["Ghi error + alert theo severity"]
    K --> L["Ops/Admin xem incident evidence"]
```

| Thành phần | Chi tiết |
|---|---|
| API/Hook | Health/status endpoint, internal job hooks |
| Screen | Admin/Ops dashboard là baseline/future tùy mức triển khai |
| Data | `refresh_tokens`, `password_reset_tokens`, `notifications`, `upload_assets`, `audit_logs` |
| Rule chính | Job thất bại phải có log/metric/alert; cleanup upload chỉ xóa asset chưa attach quá grace period |

---

## 14. Flow 13 - Privacy Data Rights [P1/Production]

```mermaid
flowchart TD
    A["User muốn xử lý dữ liệu cá nhân"] --> B{"Loại yêu cầu"}
    B -->|"Export"| C["Tạo privacy export request"]
    B -->|"Deactivate"| D["Tạo deactivate request"]
    B -->|"Delete/Anonymize"| E["Tạo anonymize request"]
    C --> F["Admin review request"]
    D --> F
    E --> F
    F --> G{"Hợp lệ theo retention/legal?"}
    G -->|"Không"| H["Reject với reason"]
    G -->|"Có"| I["Thực hiện export/deactivate/anonymize"]
    H --> J["Ghi audit + notify user"]
    I --> J
```

| Thành phần | Chi tiết |
|---|---|
| Trạng thái | P1/Production; hiện có BR/FR baseline nhưng cần API/UI/test chi tiết trước khi code |
| Data | Future `privacy_requests`, `users`, `enrollments`, `lesson_progress`, `messages`, `support_tickets`, `audit_logs` |
| Rule chính | Không xóa audit bắt buộc; anonymize phải tôn trọng retention và ràng buộc pháp lý |

---

## 15. Flow 14 - Payment, Quiz, Certificate & Engagement Roadmap [P1/P2]

```mermaid
flowchart TD
    A["Backlog feature được bật bằng scope/feature flag"] --> B{"Feature group"}
    B -->|"Quiz/Certificate P1"| C["Instructor tạo quiz"]
    C --> C1["Learner làm quiz"]
    C1 --> C2["System tính score/pass-fail"]
    C2 --> C3["Nếu đạt điều kiện: tạo certificate"]

    B -->|"Engagement P1"| D["Learner bookmark/note/reminder"]
    D --> D1["Activity timeline/continue learning"]

    B -->|"Review P1"| E["Learner review course"]
    E --> E1["Instructor xem feedback"]
    E1 --> E2["Admin hide review vi phạm nếu cần"]

    B -->|"Payment provider P2"| F["Learner checkout qua provider thật"]
    F --> F1["Provider callback/webhook"]
    F1 --> F2{"Payment success + signature valid?"}
    F2 -->|"Có"| F3["Đối soát payment thật"]
    F2 -->|"Không"| F4["Không cấp quyền học"]
    F3 --> F5["Refund/revenue future"]
```

| Thành phần | Chi tiết |
|---|---|
| Trạng thái | Không thuộc MVP code hiện tại |
| Cần bổ sung trước khi code | API contract, data model bổ sung, screen spec, UAT/test case, production policy |
| Rule chính | MVP dùng payment session mô phỏng; provider thật, webhook, refund và revenue là future scope |

---

## 16. Tổng Hợp Flow Coverage

| Flow | Actor chính | Phase | API/UI coverage hiện tại | Ghi chú |
|---|---|---|---|---|
| 01 Auth & Session | Guest, User, System | MVP | Covered | Có auth/session backend + frontend flow |
| 02 Browse/Search/Preview | Guest, Learner | MVP | Covered | Public catalog |
| 03 Enroll Course | Learner, System | MVP | Covered | Paid course dùng checkout mô phỏng và cấp enrollment sau khi session paid |
| 04 Learning & Progress | Learner, System | MVP | Covered | Core microlearning flow |
| 05 Messaging | Learner, Instructor, System | MVP | Covered | Polling trong MVP; report message là P1 |
| 06 Support Ticket | User, Admin, System | MVP | Covered | Ticket lifecycle rõ |
| 07 Course Authoring | Instructor, System | MVP | Covered | Upload asset + publish |
| 08 Manage Published Course | Instructor | MVP | Covered | Safe delete/archive |
| 09 Admin User Control | Admin, System | MVP | Covered | Audit bắt buộc |
| 10 Course Ops/Moderation | Admin | MVP/P1 | Covered/Future | MVP archive covered; P1 report queue cần mở scope |
| 11 Notification | All, System | MVP | Covered | In-app notification covered; email/retry nâng cao là future |
| 12 System Jobs/Health | System, Admin/Ops | MVP/Production | Evidence Required | Flow đã có; cần evidence job/health/alert khi triển khai |
| 13 Privacy Data Rights | User, Admin | P1/Production | Evidence Required/Future | Baseline có; self-service API/UI là P1 khi public rộng |
| 14 Roadmap Features | Learner, Instructor, Admin, System | P1/P2 | Future/Out of MVP | Quiz, engagement, review, payment provider thật |

---

## 17. Liên Kết Tài Liệu Liên Quan

| Nội dung | Tài liệu |
|---|---|
| Actor/use case đầy đủ | [Use-Case-Diagram.md](../01-requirements/Use-Case-Diagram.md) |
| Business rules | [Business-Rules.md](../01-requirements/Business-Rules.md) |
| Functional requirements | [Functional-Requirements.md](../01-requirements/Functional-Requirements.md) |
| API contract | [API-Contract-GraphQL.md](../04-api-system/API-Contract-GraphQL.md) |
| Screen list | [Screen-List.md](../05-ui-ux/Screen-List.md) |
| Frontend route map | [Route-Map.md](../09-frontend-implementation/Route-Map.md) |
| Traceability | [Traceability-Matrix.md](../07-production-readiness/Traceability-Matrix.md) |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
