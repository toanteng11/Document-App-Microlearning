# Screen List - Microlearning App

> **Mục đích:** Liệt kê toàn bộ màn hình MVP, actor được phép truy cập, route, API chính, trạng thái UI bắt buộc và backlog màn hình future.
> **Nguồn:** `../09-frontend-implementation/Route-Map.md`, `../09-frontend-implementation/Screen-Implementation-Spec.md`, `../04-api-system/API-Traceability-Matrix.md`.
> **Phiên bản:** 1.1 | Ngày cập nhật: 23/06/2026 | **Tác giả:** Business Analyst

---

## 1. Actor & Guard Legend

| Ký hiệu | Actor | Guard chính |
|---|---|---|
| Guest | Người chưa đăng nhập | `publicOnly` hoặc `optionalAuth` |
| Learner | Học viên | `authRequired`, `roleRequired(["learner"])` |
| Instructor | Giảng viên | `authRequired`, `roleRequired(["instructor"])` |
| Admin | Quản trị viên | `authRequired`, `roleRequired(["admin"])` |
| System/Ops | Tác vụ hệ thống/vận hành | Không phải màn hình end-user MVP |

MVP dùng 3 role chính: `learner`, `instructor`, `admin`. Các persona vận hành như Moderator, Support Staff, Finance/Ops là future RBAC.

---

## 2. Screen State Bắt Buộc

Mỗi screen MVP phải có các trạng thái sau nếu phù hợp:

| State | Yêu cầu UI |
|---|---|
| Loading | Skeleton/spinner ổn định layout |
| Empty | Thông điệp rõ và next action nếu có |
| Error | Message an toàn, có retry hoặc CTA |
| Forbidden | 403 state hoặc redirect login theo guard |
| Validation | Field error tiếng Việt, map đúng server error |
| Success | Toast/inline feedback sau mutation |
| Dirty/unsaved | Cảnh báo khi rời form/upload chưa lưu |

---

## 3. MVP Screen Inventory

### 3.1 Authentication

| # | Screen ID | Tên màn hình | Actor | Route | API chính | State/Rule quan trọng |
|---:|---|---|---|---|---|---|
| 1 | `SCR-AUTH-01` | Đăng nhập | Guest | `/login` | `login` | Sai mật khẩu, account locked, redirect `next` |
| 2 | `SCR-AUTH-02` | Đăng ký | Guest | `/register` | `register` | Duplicate email, password policy, success redirect |
| 3 | `SCR-AUTH-03` | Quên mật khẩu | Guest | `/forgot-password` | `forgotPassword` | Safe success message, không lộ email tồn tại |
| 4 | `SCR-AUTH-04` | Đặt lại mật khẩu | Guest | `/reset-password?token=` | `resetPassword` | Token hết hạn/đã dùng, password policy |

### 3.2 Shared/Public

| # | Screen ID | Tên màn hình | Actor | Route | API chính | State/Rule quan trọng |
|---:|---|---|---|---|---|---|
| 5 | `SCR-CMN-01` | Home | Guest, Learner, Instructor | `/` | `getPublishedCourses` | Empty catalog, course card skeleton |
| 6 | `SCR-CMN-02` | Tìm kiếm khóa học | Guest, Learner, Instructor | `/courses` | `searchCourses` | Filter chips, pagination, empty result |
| 7 | `SCR-CMN-03` | Chi tiết khóa học | Guest, Learner, Instructor | `/courses/:courseId` | `getCourseById`, `checkEnrollment`, `enrollCourse`, `createPaymentSession` | Locked lesson, free preview, paid checkout CTA |
| 8 | `SCR-CMN-04` | Hồ sơ cá nhân | Learner, Instructor, Admin | `/profile` | `getMyProfile`, `updateMyProfile`, avatar upload | Email read-only, avatar progress, dirty form |
| 9 | `SCR-CMN-05` | Thông báo | Learner, Instructor, Admin | `/notifications` | `getMyNotifications`, `markNotificationRead` | Read/unread, mark all read, empty state |
| 10 | `SCR-PAY-01` | Thanh toán mô phỏng | Learner | `/payments/:sessionId` | `getPaymentSession`, `confirmPaymentSession` | Amount, countdown, expired state, success grants enrollment |

### 3.3 Learner

| # | Screen ID | Tên màn hình | Actor | Route | API chính | State/Rule quan trọng |
|---:|---|---|---|---|---|---|
| 11 | `SCR-LRN-01` | Dashboard học viên | Learner | `/learn` | `getMyEnrollments` | Continue learning, empty first course CTA |
| 12 | `SCR-LRN-02` | Khóa học của tôi | Learner | `/learn/courses` | `getMyEnrollments` | Tabs active/completed/cancelled |
| 13 | `SCR-LRN-03` | Trình học video | Learner | `/learn/enrollments/:enrollmentId/lessons/:lessonId/video` | `getLessonById`, `updateVideoPosition`, `markLessonComplete` | Resume video, complete sau 80%, locked/forbidden |
| 14 | `SCR-LRN-04` | Trình học flashcard | Learner | `/learn/enrollments/:enrollmentId/lessons/:lessonId/flashcards` | `getLessonById`, `markLessonComplete` | Flip card, complete sau khi xem đủ |
| 15 | `SCR-LRN-05` | Trình đọc article | Learner | `/learn/enrollments/:enrollmentId/lessons/:lessonId/article` | `getLessonById`, `markLessonComplete` | Render HTML đã sanitize, complete CTA |
| 16 | `SCR-LRN-06` | Tiến độ khóa học | Learner | `/learn/enrollments/:enrollmentId/progress` | `getCourseProgress` | Progress tree, completed/current/locked |
| 17 | `SCR-LRN-07` | Hộp thư học viên | Learner | `/learn/messages` | `getMyConversations`, `getConversation`, `sendMessage` | Course-scoped, unread badge, polling |
| 18 | `SCR-LRN-08` | Tạo support ticket | Learner | `/support/new` | `createSupportTicket` | Field validation, no password/token warning |
| 19 | `SCR-LRN-09` | Lịch sử support ticket | Learner | `/support/my` | `getMyTickets` | Status badge, empty state, detail link |

### 3.4 Instructor

| # | Screen ID | Tên màn hình | Actor | Route | API chính | State/Rule quan trọng |
|---:|---|---|---|---|---|---|
| 20 | `SCR-INS-01` | Dashboard giảng viên | Instructor | `/instructor` | `getMyCourses`, stats summary | KPI, empty create course CTA |
| 21 | `SCR-INS-02` | Khóa học của tôi | Instructor | `/instructor/courses` | `getMyCourses` | Draft/published/archived filters |
| 22 | `SCR-INS-03` | Tạo khóa học | Instructor | `/instructor/courses/new` | `createCourse`, upload thumbnail | Save draft, upload progress |
| 23 | `SCR-INS-04` | Chỉnh sửa khóa học | Instructor | `/instructor/courses/:courseId/edit` | `getCourseById`, `updateCourse` | Owner guard by API, dirty form |
| 24 | `SCR-INS-05` | Quản lý nội dung course | Instructor | `/instructor/courses/:courseId/content` | Section/lesson APIs, `publishCourse` | Publish checklist, reorder keyboard fallback |
| 25 | `SCR-INS-06` | Video lesson editor | Instructor | `/instructor/lessons/:lessonId/video` | `createLesson/updateLesson`, upload video | Type/size validation, attach after upload |
| 26 | `SCR-INS-07` | Flashcard editor | Instructor | `/instructor/lessons/:lessonId/flashcards` | `createLesson/updateLesson` | Min 2 cards, card reorder |
| 27 | `SCR-INS-08` | Article editor | Instructor | `/instructor/lessons/:lessonId/article` | `createLesson/updateLesson` | Rich text sanitize/preview, min length |
| 28 | `SCR-INS-09` | Thống kê khóa học | Instructor | `/instructor/courses/:courseId/stats` | `getCourseStats` | Drop-off table, empty stats |
| 29 | `SCR-INS-10` | Hộp thư giảng viên | Instructor | `/instructor/messages` | Conversation APIs | Course-scoped conversations |
| 30 | `SCR-INS-11` | Tạo ticket giảng viên | Instructor | `/instructor/support/new` | `createSupportTicket` | Category/description validation |

### 3.5 Admin

| # | Screen ID | Tên màn hình | Actor | Route | API chính | State/Rule quan trọng |
|---:|---|---|---|---|---|---|
| 31 | `SCR-ADM-01` | Dashboard admin | Admin | `/admin` | Admin summary queries | System alerts, ticket/course/user KPI |
| 32 | `SCR-ADM-02` | Quản lý người dùng | Admin | `/admin/users` | `getAllUsers` | Data table, role/status filters |
| 33 | `SCR-ADM-03` | Chi tiết người dùng | Admin | `/admin/users/:userId` | `getUserById`, `updateUserRole`, `toggleUserActive` | Prevent self-lock, prevent last admin removal, audit cue |
| 34 | `SCR-ADM-04` | Quản lý khóa học | Admin | `/admin/courses` | `getAllCoursesAdmin` | Status/instructor/category filters |
| 35 | `SCR-ADM-05` | Chi tiết khóa học admin | Admin | `/admin/courses/:courseId` | `getCourseById`, `archiveCourse` | Archive reason required, audit |
| 36 | `SCR-ADM-06` | Quản lý support ticket | Admin | `/admin/tickets` | `getAllTickets` | Priority/status/assignee filters |
| 37 | `SCR-ADM-07` | Chi tiết support ticket | Admin | `/admin/tickets/:ticketId` | Ticket workflow mutations | State transition open -> in_progress -> resolved -> closed |
| 38 | `SCR-ADM-08` | Audit log | Admin | `/admin/audit-logs` | `getAuditLogs`, `getAuditLogById` | Read-only, metadata drawer, filters |

---

## 4. Tổng Hợp Theo Actor

| Actor | Screen count | Screen IDs |
|---|---:|---|
| Guest | 7 | `SCR-AUTH-01..04`, `SCR-CMN-01..03` |
| Learner | 15 direct + auth flow khi cần | `SCR-CMN-01..05`, `SCR-PAY-01`, `SCR-LRN-01..09`, auth flow khi cần |
| Instructor | 16 | `SCR-CMN-01..05`, `SCR-INS-01..11` |
| Admin | 10 direct + shared profile/notification | `SCR-CMN-04..05`, `SCR-ADM-01..08` |
| System/Ops | 0 end-user MVP screen | Theo `Production-Evidence-Checklist.md`, health/readiness/dashboard ngoài app |

---

## 5. Future Screen Backlog

Các màn hình sau không thuộc MVP. Chỉ đưa vào code khi API/data/test tương ứng được mở scope.

| Future ID | Module | Screen đề xuất | Actor | Điều kiện trước khi code |
|---|---|---|---|---|
| `SCR-MOD-01` | Moderation | Report content/message modal | Learner, Instructor | Có `reportContent/reportMessage` API và abuse limit |
| `SCR-MOD-02` | Moderation | Moderation queue | Admin/Moderator | Có report collection, queue filter, hide/restore API |
| `SCR-ENG-01` | Engagement | Bookmark & notes panel | Learner | Có bookmark/note model và privacy rule |
| `SCR-ENG-02` | Engagement | Reminder/streak settings | Learner | Có reminder schedule và notification policy |
| `SCR-QUIZ-01` | Quiz | Quiz builder | Instructor | Có quiz/question schema |
| `SCR-QUIZ-02` | Quiz | Quiz attempt/player | Learner | Có attempt/scoring/retry rule |
| `SCR-CERT-01` | Certificate | Certificate viewer/verify | Learner, Guest | Có certificate generation và verification API |
| `SCR-REV-01` | Review | Course review list/form | Learner, Instructor | Có review policy và moderation path |
| `SCR-PRIV-01` | Privacy | Privacy center | All signed-in | Có privacy request API hoặc manual process rõ |
| `SCR-PRIV-02` | Privacy | Admin privacy request queue | Admin | Có legal workflow và audit |
| `SCR-PAY-02` | Payment | Provider checkout thật | Learner | Có payment provider, order model, webhook, idempotency |
| `SCR-PAY-03` | Payment | Payment/refund admin | Admin/Finance | Có payment/refund/revenue API |

---

## 6. Screen Completion Checklist

Mỗi màn hình được xem là ready-to-code khi:

- Có `Screen ID`, route và guard rõ.
- Có API/query/mutation chính hoặc được đánh dấu system-only.
- Có loading, empty, error, forbidden nếu phù hợp.
- Có validation và server error mapping nếu có form.
- Có responsive behavior cho mobile/tablet/desktop.
- Có keyboard/focus requirement cho control chính.
- Có test case trong `../06-testing/Test-Cases.md`.

---

*Phiên bản: 1.1 | Ngày cập nhật: 23/06/2026*
